import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import LoginScreen from "../screens/auth/LoginScreen";
import CheckCompletionScreen from "../screens/checkCompletion/CheckCompletionScreen";
import ChecksListScreen from "../screens/checkList/ChecksListScreen";
import CheckSectionsScreen from "../screens/checkSectionList/CheckSectionsScreen";
import CheckStepScreen from "../screens/checkStep/CheckStepScreen";
import CameraScreen from "../screens/media/CameraScreen";
import PhotoPreview from "../screens/media/PhotoPreview";

export const Stack = createNativeStackNavigator();

export const RootNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={"Login"}
    >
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
      <Stack.Screen
        name="Camera"
        component={CameraScreen}
        options={{ title: "Камера" }}
      />
      <Stack.Screen
        name="PhotoPreview"
        component={PhotoPreview}
        options={{ title: "Предпросмотр" }}
      />
    </Stack.Navigator>
  );
};
