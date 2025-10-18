import { User } from "../../@types/graphql/Schema";
import { DEBUG_CONFIG } from "../../config/Debug";
import StorageService from "../local/StorageService";
import { MockAuth } from "./mocks/MockAuth";

export interface AuthResult {
  token: string;
  refreshToken: string;
  userId: number;
  login: string;
  name: string;
  expiresAt: string;
  refreshTokenExpiresAt: string;
}

export interface LoginRequest {
  login: string;
  password: string;
  deviceInfo: string;
}

export interface RefreshRequest {
  refreshToken: string;
}

class AuthService {
  private static readonly BASE_URL =
    "https://objectiv.dilap.ru/api/mobile/v1/auth";

  static async login(
    login: string,
    password: string,
    deviceInfo: string = "mobile-app"
  ): Promise<AuthResult> {
    try {
      console.log("AuthService.login", login, password, deviceInfo);
      if (DEBUG_CONFIG.USE_MOCK_AUTH) {
        const payload = await MockAuth.login(login, password);
        const user: User = {
          id: payload.userId.toString(),
          login: payload.login,
          name: payload.name,
          email: payload.login,
          password: "",
        };
        await StorageService.saveToken(
          payload.token,
          payload.refreshToken,
          payload.expiresAt,
          payload.refreshTokenExpiresAt
        );
        await StorageService.saveUser(user);
        return payload;
      }
      const response = await fetch(`${this.BASE_URL}/login`, {
        method: "POST",
        headers: {
          Accept: "text/plain",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          login,
          password,
          deviceInfo,
        } as LoginRequest),
      });

      console.log("AuthService.login response", response);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Ошибка авторизации: ${response.status} - ${errorText}`
        );
      }

      const payload: AuthResult = await response.json();

      const user: User = {
        id: payload.userId.toString(),
        login: payload.login,
        name: payload.name,
        email: payload.login,
        password: "",
      };

      await StorageService.saveToken(
        payload.token,
        payload.refreshToken,
        payload.expiresAt,
        payload.refreshTokenExpiresAt
      );
      await StorageService.saveUser(user);

      return payload;
    } catch (error) {
      console.error("AuthService.login error:", error);
      throw error;
    }
  }

  static async refreshToken(): Promise<AuthResult> {
    try {
      const refreshToken = await StorageService.getRefreshToken();
      if (!refreshToken) {
        throw new Error("Refresh token не найден");
      }
      if (DEBUG_CONFIG.USE_MOCK_AUTH) {
        const payload = await MockAuth.refresh(refreshToken);
        const user: User = {
          id: payload.userId.toString(),
          login: payload.login,
          name: payload.name,
          email: payload.login,
          password: "",
        };
        await StorageService.saveToken(
          payload.token,
          payload.refreshToken,
          payload.expiresAt,
          payload.refreshTokenExpiresAt
        );
        await StorageService.saveUser(user);
        return payload;
      }
      const response = await fetch(`${this.BASE_URL}/refresh`, {
        method: "POST",
        headers: {
          Accept: "text/plain",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refreshToken,
        } as RefreshRequest),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Ошибка обновления токена: ${response.status} - ${errorText}`
        );
      }

      const payload: AuthResult = await response.json();

      const user: User = {
        id: payload.userId.toString(),
        login: payload.login,
        name: payload.name,
        email: payload.login,
        password: "",
      };

      await StorageService.saveToken(
        payload.token,
        payload.refreshToken,
        payload.expiresAt,
        payload.refreshTokenExpiresAt
      );
      await StorageService.saveUser(user);

      return payload;
    } catch (error) {
      console.error("AuthService.refreshToken error:", error);
      throw error;
    }
  }

  static async logout(): Promise<void> {
    await StorageService.clearTokens();
  }

  static async getCurrentUser(): Promise<{
    accessToken: string;
    user: User;
  } | null> {
    const [accessToken, user] = await Promise.all([
      StorageService.getAccessToken(),
      StorageService.getUser(),
    ]);

    if (accessToken && user) {
      return { accessToken, user };
    }

    return null;
  }

  static async isTokenExpired(): Promise<boolean> {
    try {
      return await StorageService.isAccessTokenExpired();
    } catch (error) {
      console.error("AuthService.isTokenExpired error:", error);
      return true;
    }
  }

  static async isRefreshTokenExpired(): Promise<boolean> {
    try {
      return await StorageService.isRefreshTokenExpired();
    } catch (error) {
      console.error("AuthService.isRefreshTokenExpired error:", error);
      return true;
    }
  }

  static async shouldRefreshToken(): Promise<boolean> {
    try {
      const isAccessExpired = await this.isTokenExpired();
      const isRefreshExpired = await this.isRefreshTokenExpired();

      if (isRefreshExpired) {
        return false;
      }

      return isAccessExpired;
    } catch (error) {
      console.error("AuthService.shouldRefreshToken error:", error);
      return false;
    }
  }
}

export default AuthService;
