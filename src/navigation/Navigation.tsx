import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { observer, useLocalObservable } from "mobx-react-lite";
import React from "react";
import { AuthStack } from "../screens/LoginScreen";
import { AppStack } from "../screens/MainScreen";
import { useStore } from "../store";

export const Stack = createNativeStackNavigator();

export const RootNavigator = observer(() => {
  const rootStore = useStore();
  const authStore = useLocalObservable(() => rootStore.authStore);
  return authStore.isAuthenticated ? <AppStack /> : <AuthStack />;
});
