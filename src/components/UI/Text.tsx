import React from "react";
import { Text as RNText, TextProps as RNTextProps } from "react-native";
import { UIStyles } from "../../constants/UI";

export type TextVariant =
  | "h1"
  | "h2"
  | "h3"
  | "title"
  | "subtitle"
  | "body"
  | "caption"
  | "small"
  | "error"
  | "primary-button"
  | "secondary-button";

interface TextProps extends RNTextProps {
  variant?: TextVariant;
  children: React.ReactNode;
}

const Text: React.FC<TextProps> = ({
  variant = "body",
  style,
  children,
  ...props
}) => {
  const textStyle = UIStyles.text[variant];

  return (
    <RNText style={[textStyle, style]} {...props}>
      {children}
    </RNText>
  );
};

export default Text;
