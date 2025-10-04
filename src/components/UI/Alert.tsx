import React from "react";
import { View, ViewProps } from "react-native";
import { UIStyles } from "../../constants/UI";
import Text from "./Text";

type AlertType = "error" | "info" | "warning" | "success";

interface AlertProps extends ViewProps {
  type: AlertType;
  title?: string;
  message: string;
  children?: React.ReactNode;
}

const Alert: React.FC<AlertProps> = ({
  type,
  title,
  message,
  children,
  style,
  ...props
}) => {
  const getContainerStyle = () => {
    switch (type) {
      case "error":
        return UIStyles.errorContainer;
      case "info":
        return UIStyles.infoContainer;
      case "warning":
        return UIStyles.warningContainer;
      case "success":
        return UIStyles.successContainer;
      default:
        return UIStyles.infoContainer;
    }
  };

  return (
    <View style={[getContainerStyle(), style]} {...props}>
      {title && (
        <Text variant="caption" style={{ fontWeight: "600", marginBottom: 4 }}>
          {title}
        </Text>
      )}
      <Text variant="small">{message}</Text>
      {children}
    </View>
  );
};

export default Alert;
