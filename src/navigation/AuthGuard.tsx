import { useNavigation } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import React, { useEffect } from "react";
import { useStore } from "../store";

export const AuthGuard = observer(
  ({ children }: { children: React.ReactNode }) => {
    const { authStore } = useStore();
    const navigation = useNavigation();

    useEffect(() => {
      if (authStore.isAuthenticated) {
        navigation.navigate("ChecksList" as never);
      } else {
        navigation.navigate("Login" as never);
      }
    }, [authStore.isAuthenticated, navigation]);

    return <>{children}</>;
  },
);
