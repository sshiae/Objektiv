import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { enableScreens } from "react-native-screens";
import { AuthGuard } from "./src/navigation/AuthGuard";
import { RootNavigator } from "./src/navigation/Navigation";
import { initDevTools } from "./src/utils/DevTools";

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
      <NavigationContainer>
        <AuthGuard>
          <RootNavigator />
        </AuthGuard>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
