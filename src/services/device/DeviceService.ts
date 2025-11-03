import { Platform } from "react-native";
import StorageService from "../local/StorageService";

const API_MOBILE_V1_BASE = "https://objectiv.dilap.ru/api/mobile/v1";

export type MobilePlatform = "android" | "ios";

export interface RegisterPushTokenRequest {
  token: string;
  platform: MobilePlatform;
}

class DeviceService {
  static async registerPushToken(token: string): Promise<void> {
    const accessToken = await StorageService.getAccessToken();
    const platform: MobilePlatform = Platform.OS === "ios" ? "ios" : "android";

    try {
      const response = await fetch(
        `${API_MOBILE_V1_BASE}/device/register-push-token`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify({ token, platform } as RegisterPushTokenRequest),
        }
      );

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
