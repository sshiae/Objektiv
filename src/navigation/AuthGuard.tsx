import { useNavigation } from "@react-navigation/native";
import { observer, useLocalObservable } from "mobx-react-lite";
import React, { useEffect } from "react";
import { useStore } from "../store";

export const AuthGuard = observer(
  ({ children }: { children: React.ReactNode }) => {
    const rootStore = useStore();
    const authStore = useLocalObservable(() => rootStore.authStore);
    const navigation = useNavigation();

    useEffect(() => {
      if (authStore.isAuthenticated) {
        navigation.navigate("Main" as never);
      } else {
        navigation.navigate("Login" as never);
      }
    }, [authStore.isAuthenticated, navigation]);

    return <>{children}</>;
  },
);
