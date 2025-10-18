import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import Colors from "../../constants/Colors";
import Text from "./Text";

interface BackButtonProps {
  onPress: () => void;
  size?: number;
  color?: string;
  style?: any;
  label?: string;
  textStyle?: any;
}

const BackButton: React.FC<BackButtonProps> = ({
  onPress,
  size = 24,
  color = Colors.light.primary,
  style,
  label = "Назад",
  textStyle,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      style={[styles.container, style]}
    >
      <View style={styles.iconWrapper}>
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M15 18l-6-6 6-6"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
      <Text variant="body" style={[styles.label, { color }, textStyle]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconWrapper: {
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    marginLeft: 8,
    fontWeight: "500",
  },
});

export default BackButton;
