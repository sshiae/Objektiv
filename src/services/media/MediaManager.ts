import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import * as SecureStore from "expo-secure-store";
import crypto from "react-native-quick-crypto";

export type EncryptedMediaItem = {
  id: string;
  path: string;
  originalPath?: string;
  createdAt: number;
  sizeBytes: number;
  mimeType: string;
  thumbPath?: string;
  // Integrity fields (no encryption; HMAC to prevent tampering)
  md5?: string;
  signature?: string;
  originalMd5?: string;
  originalSignature?: string;
  location?: {
    latitude: number;
    longitude: number;
    accuracyMeters: number;
    timestamp: number;
    source?: string;
    isJammingSuspected?: boolean;
  };
};

const MEDIA_ROOT_DIR = `${
  (FileSystem as unknown as any).documentDirectory ||
  (FileSystem as unknown as any).cacheDirectory ||
  ""
}media/`;
const INDEX_FILE = `${MEDIA_ROOT_DIR}index.json`;
const SECURE_KEY_ID = "media_encryption_key_v1";

async function ensureMediaDir(): Promise<void> {
  const dirInfo = await FileSystem.getInfoAsync(MEDIA_ROOT_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(MEDIA_ROOT_DIR, {
      intermediates: true,
    });
  }
}

async function getOrCreateKey(): Promise<string> {
  let key: string | null = await SecureStore.getItemAsync(SECURE_KEY_ID);
  if (!key || typeof key !== "string") {
    const bytes: Uint8Array = crypto.randomBytes(32);
    const newKey = Array.from(bytes)
      .map((b: number) => b.toString(16).padStart(2, "0"))
      .join("");
    await SecureStore.setItemAsync(SECURE_KEY_ID, newKey);
    key = newKey;
  }
  return key as string;
}

async function readIndex(): Promise<Record<string, EncryptedMediaItem[]>> {
  try {
    const info = await FileSystem.getInfoAsync(INDEX_FILE);
    if (!info.exists) return {};
    const json = await FileSystem.readAsStringAsync(INDEX_FILE);
    return JSON.parse(json);
  } catch {
    return {};
  }
}

async function writeIndex(
  index: Record<string, EncryptedMediaItem[]>
): Promise<void> {
  await ensureMediaDir();
  await FileSystem.writeAsStringAsync(INDEX_FILE, JSON.stringify(index), {
    encoding: "utf8" as any,
  });
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function guessMimeTypeFromPath(path: string): string {
  if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
  if (path.endsWith(".png")) return "image/png";
  return "application/octet-stream";
}

async function ensureFileExists(uri: string): Promise<boolean> {
  const info = await FileSystem.getInfoAsync(uri);
  return !!info.exists;
}

async function createThumbnail(
  localFileUri: string,
  outThumbPath: string
): Promise<string> {
  const manipulated = await ImageManipulator.manipulateAsync(
    localFileUri,
    [{ resize: { width: 160 } }],
    { compress: 0.6, format: ImageManipulator.SaveFormat.JPEG }
  );
  await FileSystem.copyAsync({ from: manipulated.uri, to: outThumbPath });
  return outThumbPath;
}

async function compressForStorage(localFileUri: string): Promise<string> {
  const manipulated = await ImageManipulator.manipulateAsync(
    localFileUri,
    [{ resize: { width: 1600 } }],
    { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG, base64: false }
  );
  return manipulated.uri;
}

function fileExtFromMime(mime: string): string {
  if (mime === "image/png") return ".png";
  if (mime === "image/jpeg") return ".jpg";
  return ".jpg";
}

// Fast integrity helpers (no encryption)
async function computeFileMd5(
  uri: string
): Promise<{ md5: string; size: number }> {
  const info = await FileSystem.getInfoAsync(uri, { md5: true } as any);
  const size = (info as any).size ? Number((info as any).size) : 0;
  return { md5: (info as any).md5 || "", size };
}

async function signIntegrity(payload: string): Promise<string> {
  const keyHex = await getOrCreateKey();
  const keyBytes = hexToBytes(keyHex);
  const hmac = crypto.createHmac("sha256", keyBytes);
  hmac.update(payload);
  return hmac.digest("hex");
}

function buildIntegrityPayload(params: {
  id: string;
  md5: string;
  size: number;
  mimeType: string;
  kind: "compressed" | "original";
}): string {
  return `${params.id}|${params.kind}|${params.mimeType}|${params.size}|${params.md5}`;
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.startsWith("0x") ? hex.slice(2) : hex;
  const arr = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) {
    arr[i / 2] = parseInt(clean.slice(i, i + 2), 16);
  }
  return arr;
}

async function decryptLegacyFileToBase64(filePath: string): Promise<string> {
  const keyHex = await getOrCreateKey();
  const keyBytes = hexToBytes(keyHex);
  const ivHex = crypto
    .createHash("sha256")
    .update(filePath)
    .digest("hex")
    .slice(0, 32);
  const ivBytes = hexToBytes(ivHex);
  const encryptedBase64 = await FileSystem.readAsStringAsync(filePath, {
    encoding: "utf8" as any,
  });
  const decipher: any = (crypto as any).createDecipheriv(
    "aes-256-cbc",
    keyBytes,
    ivBytes
  );
  let decrypted = decipher.update(encryptedBase64, "base64", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

export default class MediaManager {
  static buildFieldKey(params: {
    reviewId: number;
    sectionId: number;
    stepIndex: number;
    fieldId: string | number;
  }): string {
    return `${params.reviewId}_${params.sectionId}_${params.stepIndex}_${params.fieldId}`;
  }

  // Backward-compatible name, but now stores RAW files + HMAC signatures (no base64 AES)
  static async addEncryptedImage(params: {
    fieldKey: string;
    localFileUri: string;
    location?: {
      latitude: number;
      longitude: number;
      accuracyMeters: number;
      timestamp: number;
      source?: string;
      isJammingSuspected?: boolean;
    };
  }): Promise<EncryptedMediaItem> {
    await ensureMediaDir();
    const id = generateId();
    const mimeType = guessMimeTypeFromPath(params.localFileUri);
    const ext = fileExtFromMime(mimeType);

    // Compressed copy
    const compressedUri = await compressForStorage(params.localFileUri);
    const targetPath = `${MEDIA_ROOT_DIR}${id}${ext}`;
    await FileSystem.copyAsync({ from: compressedUri, to: targetPath });
    const { md5, size } = await computeFileMd5(targetPath);
    const signature = await signIntegrity(
      buildIntegrityPayload({ id, md5, size, mimeType, kind: "compressed" })
    );

    // Original copy (optional but preferred)
    const originalPath = `${MEDIA_ROOT_DIR}${id}_orig${ext}`;
    try {
      await FileSystem.copyAsync({
        from: params.localFileUri,
        to: originalPath,
      });
    } catch {
      // If copy fails, continue with compressed only
    }
    const originalInfo = (await ensureFileExists(originalPath))
      ? await computeFileMd5(originalPath)
      : { md5: "", size: 0 };
    const originalSignature = originalInfo.md5
      ? await signIntegrity(
          buildIntegrityPayload({
            id,
            md5: originalInfo.md5,
            size: originalInfo.size,
            mimeType,
            kind: "original",
          })
        )
      : undefined;

    // Thumbnail
    const thumbPath = `${MEDIA_ROOT_DIR}${id}_thumb.jpg`;
    try {
      await createThumbnail(params.localFileUri, thumbPath);
    } catch {
      // ignore thumbnail failures
    }

    const item: EncryptedMediaItem = {
      id,
      path: targetPath,
      originalPath: (await ensureFileExists(originalPath))
        ? originalPath
        : undefined,
      createdAt: Date.now(),
      sizeBytes: size,
      mimeType,
      thumbPath: (await ensureFileExists(thumbPath)) ? thumbPath : undefined,
      md5,
      signature,
      originalMd5: originalInfo.md5 || undefined,
      originalSignature,
      location: params.location,
    };

    const index = await readIndex();
    const list = index[params.fieldKey] || [];
    list.push(item);
    index[params.fieldKey] = list;
    await writeIndex(index);
    return item;
  }

  static async removeItem(params: {
    fieldKey: string;
    itemId: string;
  }): Promise<void> {
    const index = await readIndex();
    const list = index[params.fieldKey] || [];
    const item = list.find((i) => i.id === params.itemId);
    const filtered = list.filter((i) => i.id !== params.itemId);
    index[params.fieldKey] = filtered;
    await writeIndex(index);
    if (item) {
      const info = await FileSystem.getInfoAsync(item.path);
      if (info.exists) {
        await FileSystem.deleteAsync(item.path, { idempotent: true });
      }
      if (item.originalPath) {
        const oinfo = await FileSystem.getInfoAsync(item.originalPath);
        if (oinfo.exists) {
          await FileSystem.deleteAsync(item.originalPath, { idempotent: true });
        }
      }
      if (item.thumbPath) {
        const tinfo = await FileSystem.getInfoAsync(item.thumbPath);
        if (tinfo.exists) {
          await FileSystem.deleteAsync(item.thumbPath, { idempotent: true });
        }
      }
    }
  }

  static async listItems(fieldKey: string): Promise<EncryptedMediaItem[]> {
    const index = await readIndex();
    return index[fieldKey] || [];
  }

  static async getPreviewDataUri(item: EncryptedMediaItem): Promise<string> {
    if (item.thumbPath && (await ensureFileExists(item.thumbPath))) {
      return `file://${item.thumbPath}`;
    }
    // Backward compatibility: decrypt legacy .enc files
    if (item.path.endsWith(".enc")) {
      const base64 = await decryptLegacyFileToBase64(item.path);
      return `data:${item.mimeType};base64,${base64}`;
    }
    // Non-legacy: read as base64 only when needed for data URI
    const base64 = await FileSystem.readAsStringAsync(item.path, {
      encoding: "base64" as any,
    });
    return `data:${item.mimeType};base64,${base64}`;
  }

  static async getPreviewUri(item: EncryptedMediaItem): Promise<string> {
    if (item.thumbPath && (await ensureFileExists(item.thumbPath))) {
      return `file://${item.thumbPath}`;
    }
    const previewOut = `${MEDIA_ROOT_DIR}${item.id}_thumb.jpg`;
    try {
      let sourceUri = item.path;
      // if legacy encrypted
      if (sourceUri.endsWith(".enc")) {
        const base64 = await decryptLegacyFileToBase64(sourceUri);
        const tmp = `${MEDIA_ROOT_DIR}${item.id}_tmp_in.jpg`;
        await FileSystem.writeAsStringAsync(tmp, base64, {
          encoding: "base64" as any,
        });
        sourceUri = tmp;
        await createThumbnail(sourceUri, previewOut);
        await FileSystem.deleteAsync(tmp, { idempotent: true });
        return `file://${previewOut}`;
      }
      await createThumbnail(sourceUri, previewOut);
      return `file://${previewOut}`;
    } catch {
      return await this.getPreviewDataUri(item);
    }
  }

  static async replaceEncryptedImage(params: {
    fieldKey: string;
    itemId: string;
    localFileUri: string;
    location?: {
      latitude: number;
      longitude: number;
      accuracyMeters: number;
      timestamp: number;
      source?: string;
      isJammingSuspected?: boolean;
    };
  }): Promise<EncryptedMediaItem> {
    await this.removeItem({ fieldKey: params.fieldKey, itemId: params.itemId });
    const newItem = await this.addEncryptedImage({
      fieldKey: params.fieldKey,
      localFileUri: params.localFileUri,
      location: params.location,
    });
    return newItem;
  }

  static async getFullResUri(item: EncryptedMediaItem): Promise<string> {
    const sourcePath = item.originalPath || item.path;
    // Legacy encrypted file case:
    if (sourcePath.endsWith(".enc")) {
      const base64 = await decryptLegacyFileToBase64(sourcePath);
      const ext = fileExtFromMime(item.mimeType);
      const out = `${MEDIA_ROOT_DIR}${item.id}_full${ext}`;
      await FileSystem.writeAsStringAsync(out, base64, {
        encoding: "base64" as any,
      });
      return `file://${out}`;
    }
    // Non-legacy: already a file URI
    return `file://${sourcePath}`;
  }

  static async verifyIntegrity(item: EncryptedMediaItem): Promise<boolean> {
    try {
      // Verify compressed
      if (item.signature && item.md5) {
        const { md5, size } = await computeFileMd5(item.path);
        const expected = await signIntegrity(
          buildIntegrityPayload({
            id: item.id,
            md5,
            size,
            mimeType: item.mimeType,
            kind: "compressed",
          })
        );
        if (expected !== item.signature) return false;
      }
      // Verify original if present
      if (item.originalPath && item.originalSignature && item.originalMd5) {
        const { md5, size } = await computeFileMd5(item.originalPath);
        const expected = await signIntegrity(
          buildIntegrityPayload({
            id: item.id,
            md5,
            size,
            mimeType: item.mimeType,
            kind: "original",
          })
        );
        if (expected !== item.originalSignature) return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  static async listItemsForReview(
    reviewId: number
  ): Promise<EncryptedMediaItem[]> {
    const index = await readIndex();
    const prefix = `${reviewId}_`;
    const items: EncryptedMediaItem[] = [];
    Object.entries(index).forEach(([key, value]) => {
      if (key.startsWith(prefix) && Array.isArray(value)) {
        items.push(...value);
      }
    });
    return items;
  }
}
