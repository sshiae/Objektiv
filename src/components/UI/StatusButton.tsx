import React from "react";
import { StyleSheet, TouchableOpacity } from "react-native";
import { ReviewStatus } from "../../@types/graphql/CheckTypes";
import Colors from "../../constants/Colors";
import { Text } from "../UI";

interface StatusButtonProps {
  reviewId: number;
  currentStatus: ReviewStatus;
  onStatusChange: (reviewId: number, newStatus: ReviewStatus) => void;
  disabled?: boolean;
}

const StatusButton: React.FC<StatusButtonProps> = ({
  reviewId,
  currentStatus,
  onStatusChange,
  disabled = false,
}) => {
  const getButtonConfig = () => {
    switch (currentStatus) {
      case "requested":
        return {
          text: "В работу",
          backgroundColor: Colors.light.primary,
          textColor: Colors.light.white,
          onPress: () => onStatusChange(reviewId, "in_progress"),
        };
      case "in_progress":
        return {
          text: "Завершить",
          backgroundColor: "#10b981", // green
          textColor: Colors.light.white,
          onPress: () => onStatusChange(reviewId, "uploading"),
        };
      case "uploading":
        return {
          text: "Загружается...",
          backgroundColor: "#6b7280", // gray
          textColor: Colors.light.white,
          onPress: undefined,
        };
      default:
        return null;
    }
  };

  const buttonConfig = getButtonConfig();

  if (!buttonConfig) {
    return null;
  }

  const isDisabled =
    disabled || !buttonConfig.onPress || currentStatus === "uploading";

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: buttonConfig.backgroundColor,
          opacity: isDisabled ? 0.6 : 1,
        },
      ]}
      onPress={buttonConfig.onPress}
      disabled={isDisabled}
    >
      <Text style={[styles.buttonText, { color: buttonConfig.textColor }]}>
        {buttonConfig.text}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 100,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: "600",
  },
});

export default StatusButton;
