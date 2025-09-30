import {
  Input as RNInput,
  InputProps as RNInputProps,
  Text as RNText,
} from "@ant-design/react-native";
import React from "react";
import { View } from "react-native";
import UIStyles from "../../constants/UI";

interface InputProps extends Omit<RNInputProps, "style"> {
  error?: string;
  containerStyle?: any;
  style?: any;
}

const Input: React.FC<InputProps> = ({
  error,
  containerStyle,
  style,
  placeholderTextColor,
  ...props
}) => {
  const containerStyleFinal = error
    ? UIStyles.input.containerError
    : UIStyles.input.container;

  return (
    <View style={[containerStyleFinal, containerStyle]}>
      <RNInput
        style={[UIStyles.input.text, style]}
        placeholderTextColor={
          placeholderTextColor || UIStyles.input.placeholder.color
        }
        {...props}
      />
      {error && (
        <RNText style={[UIStyles.text.error, { marginTop: 4 }]}>{error}</RNText>
      )}
    </View>
  );
};

export default Input;
