import { NavigationContainer } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { enableScreens } from "react-native-screens";
import SyncManagerProvider from "./src/components/SyncManagerProvider";
import { AuthGuard } from "./src/navigation/AuthGuard";
import { RootNavigator } from "./src/navigation/Navigation";
import { RootStoreProvider } from "./src/store";
import { rootStore } from "./src/store/RootStore";
import { initDevTools } from "./src/utils/DevTools";
import { setNavigationRef } from "./src/utils/NavigationUtils";

enableScreens();

if (__DEV__) {
  console.log("🔧 Development mode is ON");
  initDevTools();
} else {
  console.log("🚀 Production mode is ON");
}

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Даем время React Native полностью загрузиться
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  if (!isReady) {
    return null; // или компонент загрузки
  }

  return (
    <SafeAreaProvider>
      <SyncManagerProvider>
        <RootStoreProvider value={rootStore}>
          <NavigationContainer ref={setNavigationRef}>
            <AuthGuard>
              <RootNavigator />
            </AuthGuard>
          </NavigationContainer>
        </RootStoreProvider>
      </SyncManagerProvider>
    </SafeAreaProvider>
  );
}
