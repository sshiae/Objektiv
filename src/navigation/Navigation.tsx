import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import CheckCompletionScreen from "../screens/CheckCompletionScreen";
import CheckSectionsScreen from "../screens/CheckSectionsScreen";
import ChecksListScreen from "../screens/ChecksListScreen";
import CheckStepScreen from "../screens/CheckStepScreen";
import LoginScreen from "../screens/LoginScreen";
import StorageDebugScreen from "../screens/StorageDebugScreen";

export const Stack = createNativeStackNavigator();

export const RootNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={__DEV__ ? "StorageDebug" : "Login"}
    >
      {__DEV__ && (
        <Stack.Screen
          name="StorageDebug"
          component={StorageDebugScreen}
          options={{ title: "Storage Debug" }}
        />
      )}
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: "Вход" }}
      />
      <Stack.Screen
        name="ChecksList"
        component={ChecksListScreen}
        options={{ title: "Проверки" }}
      />
      <Stack.Screen
        name="CheckSections"
        component={CheckSectionsScreen}
        options={{ title: "Секции проверки" }}
      />
      <Stack.Screen
        name="CheckStep"
        component={CheckStepScreen}
        options={{ title: "Шаг проверки" }}
      />
      <Stack.Screen
        name="CheckCompletion"
        component={CheckCompletionScreen}
        options={{ title: "Завершение проверки" }}
      />
    </Stack.Navigator>
  );
};
