import React from "react";
import { Text, TextInput, View } from "react-native";
import { UIStyles } from "../../constants/UI";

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
      <TextInput
        style={[UIStyles.input.text, style]}
        placeholderTextColor={
          placeholderTextColor || UIStyles.input.placeholder.color
        }
        {...props}
      />
      {error && (
        <Text style={[UIStyles.text.error, { marginTop: 4 }]}>{error}</Text>
      )}
    </View>
  );
};

export default Input;
