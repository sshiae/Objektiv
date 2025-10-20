import { useNavigation } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import React, { useEffect } from "react";
import { useStore } from "../store";

export const AuthGuard = observer(
  ({ children }: { children: React.ReactNode }) => {
    const { authStore } = useStore();
    console.log("Token:", authStore.accessToken);
    const navigation = useNavigation<any>();

    useEffect(() => {
      if (authStore.isAuthenticated) {
        navigation.navigate("ChecksList");
      } else {
        navigation.navigate("Login");
      }
    }, [authStore.isAuthenticated, navigation]);

    return <>{children}</>;
  }
);
