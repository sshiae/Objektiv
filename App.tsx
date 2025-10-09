import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { enableScreens } from "react-native-screens";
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
  return (
    <SafeAreaProvider>
      <RootStoreProvider value={rootStore}>
        <NavigationContainer ref={setNavigationRef}>
          <AuthGuard>
            <RootNavigator />
          </AuthGuard>
        </NavigationContainer>
      </RootStoreProvider>
    </SafeAreaProvider>
  );
}
