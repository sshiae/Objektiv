declare module "react-native-quick-crypto" {
  type BinaryLike = string | ArrayBuffer | ArrayBufferView | Uint8Array;

  interface Hmac {
    update(data: BinaryLike): Hmac;
    digest(encoding?: "hex" | "base64" | "binary"): string;
  }

  interface Hash {
    update(data: BinaryLike): Hash;
    digest(encoding?: "hex" | "base64" | "binary"): string;
  }

  interface Decipher {
    update(
      data: BinaryLike,
      inputEncoding?: "base64" | "hex" | "binary",
      outputEncoding?: "utf8" | "binary"
    ): string;
    final(outputEncoding?: "utf8" | "binary"): string;
  }

  interface CryptoModule {
    createHmac(algorithm: string, key: BinaryLike): Hmac;
    randomBytes(size: number): Uint8Array;
    createHash(algorithm: string): Hash;
    createDecipheriv(
      algorithm: string,
      key: BinaryLike,
      iv: BinaryLike
    ): Decipher;
  }

  const crypto: CryptoModule;
  export default crypto;
}
