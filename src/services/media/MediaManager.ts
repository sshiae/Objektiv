import CryptoJS from "crypto-js";
import * as ExpoCrypto from "expo-crypto";
import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import * as SecureStore from "expo-secure-store";

export type EncryptedMediaItem = {
  id: string;
  path: string;
  originalPath?: string;
  createdAt: number;
  sizeBytes: number;
  mimeType: string;
  thumbPath?: string;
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
    const bytes: Uint8Array = await ExpoCrypto.getRandomBytesAsync(32);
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

async function encryptBase64ToFile(
  base64: string,
  outFilePath: string
): Promise<number> {
  const keyHex = await getOrCreateKey();
  const keyWordArray = CryptoJS.enc.Hex.parse(keyHex);
  const ivHex = CryptoJS.SHA256(outFilePath)
    .toString(CryptoJS.enc.Hex)
    .slice(0, 32);
  const ivWordArray = CryptoJS.enc.Hex.parse(ivHex);
  const cipherText = CryptoJS.AES.encrypt(base64, keyWordArray, {
    iv: ivWordArray,
  }).toString();
  await FileSystem.writeAsStringAsync(outFilePath, cipherText, {
    encoding: "utf8" as any,
  });
  const info = await FileSystem.getInfoAsync(outFilePath);
  return info.exists && (info as any).size ? Number((info as any).size) : 0;
}

async function decryptFileToBase64(filePath: string): Promise<string> {
  const keyHex = await getOrCreateKey();
  const keyWordArray = CryptoJS.enc.Hex.parse(keyHex);
  const encrypted = await FileSystem.readAsStringAsync(filePath, {
    encoding: "utf8" as any,
  });
  const ivHex = CryptoJS.SHA256(filePath)
    .toString(CryptoJS.enc.Hex)
    .slice(0, 32);
  const ivWordArray = CryptoJS.enc.Hex.parse(ivHex);
  const bytes = CryptoJS.AES.decrypt(encrypted, keyWordArray, {
    iv: ivWordArray,
  });
  const base64 = bytes.toString(CryptoJS.enc.Utf8);
  return base64;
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
    const targetPath = `${MEDIA_ROOT_DIR}${id}.enc`;
    const originalEncPath = `${MEDIA_ROOT_DIR}${id}_orig.enc`;
    const compressedUri = await compressForStorage(params.localFileUri);
    const base64 = await FileSystem.readAsStringAsync(compressedUri, {
      encoding: "base64" as any,
    });
    const sizeBytes = await encryptBase64ToFile(base64, targetPath);

    // Store original (full-resolution) encrypted alongside, for full-size viewing on demand
    try {
      const originalBase64 = await FileSystem.readAsStringAsync(
        params.localFileUri,
        { encoding: "base64" as any }
      );
      await encryptBase64ToFile(originalBase64, originalEncPath);
    } catch {
      // If original encryption fails, continue with compressed only
    }

    const mimeType = guessMimeTypeFromPath(params.localFileUri);
    const thumbPath = `${MEDIA_ROOT_DIR}${id}_thumb.jpg`;
    try {
      await createThumbnail(params.localFileUri, thumbPath);
    } catch {
      // ignore thumbnail failures
    }
    const item: EncryptedMediaItem = {
      id,
      path: targetPath,
      originalPath: (await ensureFileExists(originalEncPath))
        ? originalEncPath
        : undefined,
      createdAt: Date.now(),
      sizeBytes,
      mimeType,
      thumbPath: (await ensureFileExists(thumbPath)) ? thumbPath : undefined,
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
    const base64 = await decryptFileToBase64(item.path);
    return `data:${item.mimeType};base64,${base64}`;
  }

  static async getPreviewUri(item: EncryptedMediaItem): Promise<string> {
    if (item.thumbPath && (await ensureFileExists(item.thumbPath))) {
      return `file://${item.thumbPath}`;
    }
    const previewOut = `${MEDIA_ROOT_DIR}${item.id}_thumb.jpg`;
    try {
      const base64 = await decryptFileToBase64(item.path);
      const tmp = `${MEDIA_ROOT_DIR}${item.id}_tmp_in.jpg`;
      await FileSystem.writeAsStringAsync(tmp, base64, {
        encoding: "base64" as any,
      });
      await createThumbnail(tmp, previewOut);
      await FileSystem.deleteAsync(tmp, { idempotent: true });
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
    // Prefer original if available; fall back to compressed path
    const sourcePath = item.originalPath || item.path;
    const base64 = await decryptFileToBase64(sourcePath);
    const ext = fileExtFromMime(item.mimeType);
    const out = `${MEDIA_ROOT_DIR}${item.id}_full${ext}`;
    await FileSystem.writeAsStringAsync(out, base64, {
      encoding: "base64" as any,
    });
    return `file://${out}`;
  }
}
