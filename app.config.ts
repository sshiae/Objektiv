import type { ExpoConfig } from "@expo/config";

const isNewArchEnv = process.env.EXPO_NEW_ARCH_ENABLED;
const isNewArchEnabled =
  isNewArchEnv === "1" ? true : isNewArchEnv === "0" ? false : true;

export default (): ExpoConfig => ({
  name: "objektiv",
  slug: "objektiv",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "objektiv",
  userInterfaceStyle: "automatic",
  newArchEnabled: isNewArchEnabled,
  jsEngine: "hermes",
  splash: {
    image: "./assets/images/splash-icon.png",
    resizeMode: "contain",
    backgroundColor: "#FFFFFF",
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.objektiv",
    googleServicesFile: "./GoogleService-Info.plist",
    infoPlist: {
      UIBackgroundModes: ["remote-notification"],
    },
  },
  android: {
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false,
    package: "com.objektiv",
    jsEngine: "hermes",
    googleServicesFile: "./android/app/google-services.json",
  },
  web: {
    output: "single",
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    "expo-localization",
    "expo-secure-store",
    "expo-web-browser",
    [
      "expo-notifications",
      {
        mode: "production",
        android: {
          icon: "./assets/images/android-icon-foreground.png",
          color: "#1976D2",
        },
      },
    ],
    [
      "expo-build-properties",
      {
        android: {
          kotlinVersion: "2.0.21",
        },
        ios: {
          useFrameworks: "static",
        },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    router: {},
    eas: {
      projectId: "9ea5107f-603a-4f0c-a279-38ae59fb3a7b",
    },
  },
  owner: "shiae",
});
