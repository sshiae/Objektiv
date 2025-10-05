import React from "react";
import { TouchableOpacity, TouchableOpacityProps } from "react-native";
import { UIStyles } from "../../constants/UI";
import Text, { TextVariant } from "./Text";

type ButtonVariant = "primary" | "secondary" | "outline" | "small" | "large";

interface ButtonProps extends TouchableOpacityProps {
  variant?: ButtonVariant;
  title?: string;
  children?: React.ReactNode;
  loading?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  title,
  children,
  onPress,
  disabled = false,
  loading = false,
  style,
  ...props
}) => {
  const buttonStyle = UIStyles.button[variant];
  const variantForContent = `${variant}-button` as TextVariant;
  const content =
    children ||
    (title ? <Text variant={variantForContent}>{title}</Text> : null);

  return (
    <TouchableOpacity
      style={[buttonStyle, disabled && { opacity: 0.6 }, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {content}
    </TouchableOpacity>
  );
};

export default Button;
