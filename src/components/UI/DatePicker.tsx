import React, { useState } from "react";
import { Modal, StyleSheet, TouchableOpacity, View } from "react-native";
import Colors from "../../constants/Colors";
import { BorderRadius, Spacing } from "../../constants/UI";
import Calendar from "./Calendar";
import Text from "./Text";

interface CustomDatePickerProps {
  value?: string | Date;
  onChange: (date: string) => void;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
  format?: string;
  disabled?: boolean;
  error?: string;
  style?: any;
}

const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  value,
  onChange,
  placeholder = "Выберите дату",
  minDate = new Date(1900, 0, 1),
  maxDate = new Date(2100, 11, 31),
  format = "DD.MM.YYYY",
  disabled = false,
  error,
  style,
}) => {
  const [showModal, setShowModal] = useState(false);

  const formatDate = (date: string | Date) => {
    if (!date) return "";
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const handleDateChange = (date: Date) => {
    const isoDate = date.toISOString().split("T")[0];
    onChange(isoDate);
    setShowModal(false);
  };

  const handlePress = () => {
    if (!disabled) {
      setShowModal(true);
    }
  };

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        style={[
          styles.button,
          disabled && styles.buttonDisabled,
          error && styles.buttonError,
        ]}
        onPress={handlePress}
        disabled={disabled}
      >
        <Text
          variant="body"
          style={[
            styles.buttonText,
            disabled && styles.buttonTextDisabled,
            error && styles.buttonTextError,
          ]}
        >
          📅 {value ? formatDate(value) : placeholder}
        </Text>
      </TouchableOpacity>

      <Modal
        visible={showModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text variant="subtitle" style={styles.modalTitle}>
                Выберите дату
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.pickerContainer}>
              <Calendar
                value={value ? new Date(value) : new Date()}
                onChange={handleDateChange}
                minDate={minDate}
                maxDate={maxDate}
              />
            </View>
          </View>
        </View>
      </Modal>

      {error && (
        <Text variant="error" style={styles.errorText}>
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.sm,
  },
  button: {
    backgroundColor: Colors.light.inputBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.inputBorder,
    alignItems: "center",
  },
  buttonDisabled: {
    backgroundColor: Colors.light.muted,
    borderColor: Colors.light.textSecondary,
  },
  buttonError: {
    borderColor: Colors.light.error,
  },
  buttonText: {
    color: Colors.light.textPrimary,
    fontWeight: "500",
  },
  buttonTextDisabled: {
    color: Colors.light.textSecondary,
  },
  buttonTextError: {
    color: Colors.light.error,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: Colors.light.white,
    borderRadius: BorderRadius.xl,
    margin: Spacing.lg,
    maxHeight: "80%",
    width: "90%",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.inputBorder,
  },
  modalTitle: {
    fontWeight: "600",
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.light.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  closeButtonText: {
    fontSize: 18,
    color: Colors.light.textSecondary,
    fontWeight: "bold",
  },
  pickerContainer: {
    padding: Spacing.lg,
  },
  picker: {
    backgroundColor: Colors.light.white,
  },
  errorText: {
    marginTop: Spacing.xs,
    color: Colors.light.error,
  },
});

export default CustomDatePicker;
