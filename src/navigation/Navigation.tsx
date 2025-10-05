import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import CheckCompletionScreen from "../screens/CheckCompletionScreen";
import CheckSectionsScreen from "../screens/CheckSectionsScreen";
import ChecksListScreen from "../screens/ChecksListScreen";
import CheckStepScreen from "../screens/CheckStepScreen";
import LoginScreen from "../screens/LoginScreen";
import MainScreen from "../screens/MainScreen";

export const Stack = createNativeStackNavigator();

export const RootNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: "Вход" }}
      />
      <Stack.Screen
        name="Main"
        component={MainScreen}
        options={{ title: "Главная" }}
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
