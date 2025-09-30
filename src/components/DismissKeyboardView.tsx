import React from "react";
import {
  Keyboard,
  TouchableWithoutFeedback,
  View,
  ViewStyle,
} from "react-native";

interface DismissKeyboardViewProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

const DismissKeyboardView: React.FC<DismissKeyboardViewProps> = ({
  children,
  style,
}) => {
  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  return (
    <TouchableWithoutFeedback onPress={dismissKeyboard}>
      <View style={[{ flex: 1 }, style]}>{children}</View>
    </TouchableWithoutFeedback>
  );
};

export default DismissKeyboardView;
