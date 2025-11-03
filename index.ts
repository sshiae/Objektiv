import messaging from "@react-native-firebase/messaging";
import { registerRootComponent } from "expo";
import "react-native-gesture-handler";
import "react-native-get-random-values";
import App from "./App";

// Handle background messages
messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  console.log("[FCM] Background message:", JSON.stringify(remoteMessage));
});

registerRootComponent(App);
