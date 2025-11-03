import { Platform } from "react-native";
import { DEVICE_BASE_URL } from "../../constants/Api";
import StorageService from "../local/StorageService";

export type MobilePlatform = "android" | "ios";

export interface RegisterPushTokenRequest {
  token: string;
  platform: MobilePlatform;
  refreshToken?: string | null;
}

class DeviceService {
  static async registerPushToken(token: string): Promise<void> {
    const accessToken = await StorageService.getAccessToken();
    const refreshToken = await StorageService.getRefreshToken();
    const platform: MobilePlatform = Platform.OS === "ios" ? "ios" : "android";

    try {
      const response = await fetch(`${DEVICE_BASE_URL}/register-push-token`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          token,
          platform,
          refreshToken,
        } as RegisterPushTokenRequest),
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        throw new Error(
          `register-push-token failed: ${response.status} ${errorText}`
        );
      }
    } catch (e) {
      console.warn("DeviceService.registerPushToken error:", e);
    }
  }
}

export default DeviceService;
