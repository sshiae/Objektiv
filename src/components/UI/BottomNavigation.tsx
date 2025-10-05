import React from "react";
import { StyleSheet, TouchableOpacity, View, ViewStyle } from "react-native";
import Colors from "../../constants/Colors";
import { BorderRadius, Spacing } from "../../constants/UI";
import { Text } from "./index";

interface NavigationItem {
  label: string;
  isActive?: boolean;
  onPress?: () => void;
  disabled?: boolean;
}

interface BottomNavigationProps {
  items: NavigationItem[];
  style?: ViewStyle;
  backgroundColor?: string;
  borderTopColor?: string;
}

const BottomNavigation: React.FC<BottomNavigationProps> = ({
  items,
  style,
  backgroundColor = Colors.light.white,
  borderTopColor = Colors.light.inputBorder,
}) => {
  const navigationStyle = [
    styles.bottomNavigation,
    { backgroundColor, borderTopColor },
    style,
  ];

  return (
    <View style={navigationStyle}>
      {items.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={[
            styles.navItem,
            item.isActive && styles.navItemActive,
            item.disabled && styles.navItemDisabled,
          ]}
          onPress={item.onPress}
          disabled={item.disabled}
        >
          <Text
            variant="small"
            style={[
              styles.navItemText,
              item.isActive && styles.navItemTextActive,
              item.disabled && styles.navItemTextDisabled,
            ]}
          >
            {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNavigation: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    backgroundColor: Colors.light.white,
    borderTopWidth: 1,
    borderTopColor: Colors.light.inputBorder,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  navItemActive: {
    backgroundColor: Colors.light.primary,
    borderRadius: BorderRadius.md,
  },
  navItemText: {
    color: Colors.light.textSecondary,
  },
  navItemTextActive: {
    color: Colors.light.white,
    fontWeight: "600",
  },
  navItemDisabled: {
    opacity: 0.5,
  },
  navItemTextDisabled: {
    color: Colors.light.textSecondary,
    opacity: 0.5,
  },
});

export default BottomNavigation;
