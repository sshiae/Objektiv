import { NavigationContainerRef } from "@react-navigation/native";

let navigationRef: NavigationContainerRef<any> | null = null;

export const setNavigationRef = (ref: NavigationContainerRef<any>) => {
  navigationRef = ref;
};

export const navigateToLogin = () => {
  if (navigationRef) {
    navigationRef.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  } else {
    console.warn("Navigation ref is not set");
  }
};

export const getNavigationRef = () => {
  return navigationRef;
};
