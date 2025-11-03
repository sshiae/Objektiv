import messaging, {
  FirebaseMessagingTypes,
} from "@react-native-firebase/messaging";
import { PermissionsAndroid, Platform } from "react-native";
import DeviceService from "../device/DeviceService";
import LocalStorageService from "../local/LocalStorageService";

const STORAGE_KEY_FCM_TOKEN = "fcm_token";

async function requestAndroidPostNotificationPermission(): Promise<boolean> {
  if (Platform.OS !== "android") return true;
  // POST_NOTIFICATIONS permission is required on Android 13+
  if (Platform.Version < 33) return true;
  try {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  } catch (e) {
    console.warn("POST_NOTIFICATIONS request failed:", e);
    return false;
  }
}

async function requestFcmPermissions(): Promise<boolean> {
  try {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    return enabled;
  } catch (e) {
    console.warn("FCM permission request failed:", e);
    return false;
  }
}

async function getAndStoreFcmToken(): Promise<string | null> {
  try {
    const token = await messaging().getToken();
    if (token) {
      LocalStorageService.setItem<string>(
        STORAGE_KEY_FCM_TOKEN,
        token,
        180 * 24 * 60 * 60 * 1000
      );
      console.log("[FCM] Token:", token);
      // send to backend
      DeviceService.registerPushToken(token).catch(() => undefined);
      return token;
    }
    return null;
  } catch (e) {
    console.warn("Failed to get FCM token:", e);
    return null;
  }
}

export async function initializePushNotifications(
  onMessage?: (message: FirebaseMessagingTypes.RemoteMessage) => void
): Promise<void> {
  // On Android ensure Google Play Services/auto init is okay
  if (Platform.OS === "android") {
    await requestAndroidPostNotificationPermission();
  }
  if (Platform.OS === "ios") {
    try {
      await messaging().registerDeviceForRemoteMessages();
    } catch {
      // ignore
    }
  }

  const hasPermission = await requestFcmPermissions();
  if (!hasPermission) {
    console.warn("Notifications permission not granted");
  }

  await getAndStoreFcmToken();

  messaging().onTokenRefresh((t) => {
    LocalStorageService.setItem<string>(
      STORAGE_KEY_FCM_TOKEN,
      t,
      180 * 24 * 60 * 60 * 1000
    );
    console.log("[FCM] Token refreshed:", t);
    DeviceService.registerPushToken(t).catch(() => undefined);
  });

  // Foreground messages
  messaging().onMessage(async (remoteMessage) => {
    console.log("[FCM] Foreground message:", JSON.stringify(remoteMessage));
    if (onMessage) onMessage(remoteMessage);
  });

  // When app opened from a quit state by tapping a notification
  messaging()
    .getInitialNotification()
    .then((remoteMessage) => {
      if (remoteMessage) {
        console.log(
          "[FCM] Opened from quit state:",
          JSON.stringify(remoteMessage)
        );
      }
    })
    .catch(() => undefined);

  // When app in background and user taps notification
  messaging().onNotificationOpenedApp((remoteMessage) => {
    console.log("[FCM] Opened from background:", JSON.stringify(remoteMessage));
  });
}

export function getStoredFcmToken(): string | null {
  return LocalStorageService.getItem<string>(STORAGE_KEY_FCM_TOKEN);
}
