import React from "react";
import { StyleSheet, View } from "react-native";
import { BottomNavigation } from "./index";

// Пример 1: Базовая навигация
export const BasicBottomNavigationExample = () => (
  <View style={styles.container}>
    <BottomNavigation
      items={[
        { label: "Главная" },
        { label: "Проверки", isActive: true },
        { label: "Профиль" },
      ]}
    />
  </View>
);

// Пример 2: Навигация с обработчиками
export const InteractiveBottomNavigationExample = () => (
  <View style={styles.container}>
    <BottomNavigation
      items={[
        {
          label: "Главная",
          onPress: () => console.log("Главная нажата"),
        },
        {
          label: "Проверки",
          isActive: true,
          onPress: () => console.log("Проверки нажаты"),
        },
        {
          label: "Профиль",
          onPress: () => console.log("Профиль нажат"),
        },
      ]}
    />
  </View>
);

// Пример 3: Навигация с отключенными элементами
export const DisabledBottomNavigationExample = () => (
  <View style={styles.container}>
    <BottomNavigation
      items={[
        { label: "Главная" },
        { label: "Проверки", isActive: true },
        { label: "Профиль", disabled: true },
      ]}
    />
  </View>
);

// Пример 4: Кастомные стили
export const CustomStyledBottomNavigationExample = () => (
  <View style={styles.container}>
    <BottomNavigation
      items={[
        { label: "Главная" },
        { label: "Проверки", isActive: true },
        { label: "Профиль" },
      ]}
      backgroundColor="#f8f9fa"
      borderTopColor="#e9ecef"
    />
  </View>
);

// Пример 5: Навигация с большим количеством элементов
export const ExtendedBottomNavigationExample = () => (
  <View style={styles.container}>
    <BottomNavigation
      items={[
        { label: "Главная" },
        { label: "Проверки", isActive: true },
        { label: "Отчеты" },
        { label: "Настройки" },
        { label: "Профиль" },
      ]}
    />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
});
