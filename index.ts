import messaging from "@react-native-firebase/messaging";
import { registerRootComponent } from "expo";
import "react-native-gesture-handler";
import "react-native-get-random-values";
import "react-native-quick-crypto";
import App from "./App";

messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  console.log("[FCM] Background message:", JSON.stringify(remoteMessage));
});

registerRootComponent(App);
