import * as SecureStore from "expo-secure-store";
import { User } from "../@types/graphql/Schema";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";
const ACCESS_TOKEN_EXPIRES_KEY = "access_token_expires";
const REFRESH_TOKEN_EXPIRES_KEY = "refresh_token_expires";
const USER_KEY = "current_user";

class StorageService {
  static saveToken = async (
    accessToken: string,
    refreshToken: string | null,
    accessTokenExpires?: string,
    refreshTokenExpires?: string,
  ) => {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
    }
    if (accessTokenExpires) {
      await SecureStore.setItemAsync(
        ACCESS_TOKEN_EXPIRES_KEY,
        accessTokenExpires,
      );
    }
    if (refreshTokenExpires) {
      await SecureStore.setItemAsync(
        REFRESH_TOKEN_EXPIRES_KEY,
        refreshTokenExpires,
      );
    }
  };

  static getAccessToken = (): Promise<string | null> => {
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  };

  static getRefreshToken = (): Promise<string | null> => {
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  };

  static getAccessTokenExpires = (): Promise<string | null> => {
    return SecureStore.getItemAsync(ACCESS_TOKEN_EXPIRES_KEY);
  };

  static getRefreshTokenExpires = (): Promise<string | null> => {
    return SecureStore.getItemAsync(REFRESH_TOKEN_EXPIRES_KEY);
  };

  static clearTokens = async () => {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_EXPIRES_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_EXPIRES_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
  };

  static saveUser = async (user: User) => {
    try {
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.log("Error saving user", e);
    }
  };

  static getUser = async (): Promise<User | null> => {
    try {
      const raw = await SecureStore.getItemAsync(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  static isTokenExpired = async (
    expiresAt: string | null,
  ): Promise<boolean> => {
    if (!expiresAt) return true;

    try {
      const expirationDate = new Date(expiresAt);
      const now = new Date();
      const bufferTime = 30 * 1000;
      return now.getTime() + bufferTime >= expirationDate.getTime();
    } catch (error) {
      console.error("Error parsing token expiration date:", error);
      return true;
    }
  };

  static isAccessTokenExpired = async (): Promise<boolean> => {
    const expiresAt = await this.getAccessTokenExpires();
    return this.isTokenExpired(expiresAt);
  };

  static isRefreshTokenExpired = async (): Promise<boolean> => {
    const expiresAt = await this.getRefreshTokenExpires();
    return this.isTokenExpired(expiresAt);
  };
}

export default StorageService;
