import messaging, {
  FirebaseMessagingTypes,
} from "@react-native-firebase/messaging";
import * as Notifications from "expo-notifications";
import { PermissionsAndroid, Platform } from "react-native";
import DeviceService from "../device/DeviceService";
import LocalStorageService from "../local/LocalStorageService";

const STORAGE_KEY_FCM_TOKEN = "fcm_token";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function requestAndroidPostNotificationPermission(): Promise<boolean> {
  console.log(
    "[Push] requestAndroidPostNotificationPermission() start (api:",
    Platform.Version,
    ")"
  );
  if (Platform.OS !== "android") return true;
  if (Platform.Version < 33) return true;
  try {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
    const granted = result === PermissionsAndroid.RESULTS.GRANTED;
    console.log("[Push] POST_NOTIFICATIONS granted:", granted);
    return granted;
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
    console.log(
      "[Push] FCM requestPermission ->",
      authStatus,
      "enabled:",
      enabled
    );
    return enabled;
  } catch (e) {
    console.warn("FCM permission request failed:", e);
    return false;
  }
}

async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== "android") return;
  try {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [250, 250, 250, 250],
      sound: undefined,
    });
  } catch (e) {
    console.warn("[Push] setNotificationChannelAsync error:", e);
  }
}

function getTitleAndBody(remoteMessage: FirebaseMessagingTypes.RemoteMessage): {
  title?: string;
  body?: string;
} {
  const title =
    typeof remoteMessage.notification?.title === "string"
      ? remoteMessage.notification.title
      : typeof remoteMessage.data?.title === "string"
      ? (remoteMessage.data.title as string)
      : undefined;
  const body =
    typeof remoteMessage.notification?.body === "string"
      ? remoteMessage.notification.body
      : typeof remoteMessage.data?.body === "string"
      ? (remoteMessage.data.body as string)
      : undefined;
  return { title, body };
}

async function getAndStoreFcmToken(): Promise<string | null> {
  try {
    console.log("[Push] Getting FCM token...");
    const token = await messaging().getToken();
    if (token) {
      LocalStorageService.setItem<string>(
        STORAGE_KEY_FCM_TOKEN,
        token,
        180 * 24 * 60 * 60 * 1000
      );
      console.log("[FCM] Token obtained:", token);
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
  console.log("[Push] initializePushNotifications() platform:", Platform.OS);
  if (Platform.OS === "android") {
    const granted = await requestAndroidPostNotificationPermission();
    console.log("[Push] Android notifications permission:", granted);
  }
  if (Platform.OS === "ios") {
    try {
      console.log("[Push] iOS registerDeviceForRemoteMessages()...");
      await messaging().registerDeviceForRemoteMessages();
      console.log("[Push] iOS registerDeviceForRemoteMessages done");
    } catch {
      // ignore
    }
  }

  await ensureAndroidNotificationChannel();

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
    const prev = LocalStorageService.getItem<string>(STORAGE_KEY_FCM_TOKEN);
    console.log("[FCM] Token refreshed. prev:", prev, " next:", t);
    DeviceService.registerPushToken(t).catch(() => undefined);
  });

  messaging().onMessage(async (remoteMessage) => {
    console.log(
      "[FCM] Foreground message received. hasNotification:",
      !!remoteMessage.notification,
      " dataKeys:",
      Object.keys(remoteMessage.data || {})
    );
    if (onMessage) onMessage(remoteMessage);

    const { title, body } = getTitleAndBody(remoteMessage);
    if (title || body) {
      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: title || undefined,
            body: body || undefined,
            data: remoteMessage.data,
          },
          trigger: null,
        });
      } catch (e) {
        console.warn("[Push] scheduleNotificationAsync error:", e);
      }
    }
  });

  messaging()
    .getInitialNotification()
    .then((remoteMessage) => {
      if (remoteMessage) {
        console.log(
          "[FCM] Opened from quit state. dataKeys:",
          Object.keys(remoteMessage.data || {})
        );
      }
    })
    .catch(() => undefined);

  messaging().onNotificationOpenedApp((remoteMessage) => {
    console.log(
      "[FCM] Opened from background. dataKeys:",
      Object.keys(remoteMessage?.data || {})
    );
  });
}

export function getStoredFcmToken(): string | null {
  return LocalStorageService.getItem<string>(STORAGE_KEY_FCM_TOKEN);
}
