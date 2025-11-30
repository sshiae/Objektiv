import React from "react";
import { Text, TextInput, View } from "react-native";
import { Spacing, UIStyles } from "../../constants/UI";

interface InputProps {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onBlur?: () => void;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  secureTextEntry?: boolean;
  editable?: boolean;
  error?: string;
  containerStyle?: any;
  style?: any;
  placeholderTextColor?: string;
  rightElement?: React.ReactNode;
}

const Input: React.FC<InputProps> = ({
  error,
  containerStyle,
  style,
  placeholderTextColor,
  rightElement,
  ...props
}) => {
  const containerStyleFinal = error
    ? UIStyles.input.containerError
    : UIStyles.input.container;

  return (
    <View style={[containerStyleFinal, containerStyle]}>
      <View style={{ position: "relative" }}>
        <TextInput
          style={[
            UIStyles.input.text,
            style,
            rightElement ? { paddingRight: 40 } : null,
          ]}
          placeholderTextColor={
            placeholderTextColor || UIStyles.input.placeholder.color
          }
          {...props}
        />
        {rightElement && (
          <View
            style={{
              position: "absolute",
              right: Spacing.md,
              top: 0,
              bottom: 0,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {rightElement}
          </View>
        )}
      </View>
      {error && (
        <Text style={[UIStyles.text.error, { marginTop: 4 }]}>{error}</Text>
      )}
    </View>
  );
};

export default Input;
