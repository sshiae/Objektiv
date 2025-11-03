import { NavigationContainer } from "@react-navigation/native";
import * as SplashScreen from "expo-splash-screen";
import { useCallback, useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { enableScreens } from "react-native-screens";
import SyncManagerProvider from "./src/components/SyncManagerProvider";
import { AlertHost } from "./src/components/UI";
import { AuthGuard } from "./src/navigation/AuthGuard";
import { RootNavigator } from "./src/navigation/Navigation";
import { initializePushNotifications } from "./src/services/notifications/PushNotifications";
import { RootStoreProvider } from "./src/store";
import { rootStore } from "./src/store/RootStore";
import { initDevTools } from "./src/utils/DevTools";
import { setNavigationRef } from "./src/utils/NavigationUtils";

enableScreens();

void SplashScreen.preventAutoHideAsync();

if (__DEV__) {
  console.log("🔧 Development mode is ON");
  initDevTools();
} else {
  console.log("🚀 Production mode is ON");
}

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    const prepare = async () => {
      try {
        await initializePushNotifications();
      } catch (e) {
        console.warn("Failed to initialize push notifications:", e);
      }
      setAppIsReady(true);
    };
    prepare();
  }, []);

  const onNavigationReady = useCallback(async () => {
    try {
      await SplashScreen.hideAsync();
    } catch {
      // no-op: hiding twice throws; ignore
    }
  }, []);

  if (!appIsReady) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <SyncManagerProvider>
        <RootStoreProvider value={rootStore}>
          <NavigationContainer
            ref={setNavigationRef}
            onReady={onNavigationReady}
          >
            <AuthGuard>
              <RootNavigator />
            </AuthGuard>
            <AlertHost />
          </NavigationContainer>
        </RootStoreProvider>
      </SyncManagerProvider>
    </SafeAreaProvider>
  );
}
