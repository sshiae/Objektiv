import React, { useState } from "react";
import { Alert, Modal, StyleSheet, TouchableOpacity, View } from "react-native";
import { FieldParameters, FieldType } from "../../@types/graphql/CheckTypes";
import Colors from "../../constants/Colors";
import { BorderRadius, Spacing } from "../../constants/UI";
import {
  getValidationErrorMessage,
  validateByRegex,
} from "../../utils/ValidationUtils";
import { Calendar, Input, Text } from "../UI";

interface DynamicFieldProps {
  type: FieldType;
  title: string;
  parameters: FieldParameters;
  isRequired: boolean;
  value?: any;
  onChange: (value: any) => void;
  error?: string;
}

const DynamicField: React.FC<DynamicFieldProps> = ({
  type,
  title,
  parameters,
  isRequired,
  value,
  onChange,
  error,
}) => {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [stringValidationError, setStringValidationError] =
    useState<string>("");
  const [textValidationError, setTextValidationError] = useState<string>("");
  const [showCalendar, setShowCalendar] = useState(false);

  const renderFileField = () => {
    const { file_type } = parameters;

    return (
      <View style={styles.fieldContainer}>
        <Text variant="subtitle" style={styles.fieldTitle}>
          {title} {isRequired && <Text style={styles.required}>*</Text>}
        </Text>

        {file_type?.photo && (
          <View style={styles.fileSection}>
            <Text variant="body" style={styles.fileLabel}>
              Фотографии ({file_type.photo.min}-{file_type.photo.max} шт.)
            </Text>
            <TouchableOpacity style={styles.fileButton}>
              <Text variant="body" style={styles.fileButtonText}>
                📷 Прикрепить фото
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {file_type?.video && (
          <View style={styles.fileSection}>
            <Text variant="body" style={styles.fileLabel}>
              Видео ({file_type.video.min}-{file_type.video.max} шт.,
              {file_type.video.duration_min}-{file_type.video.duration_max}{" "}
              сек.)
            </Text>
            <TouchableOpacity style={styles.fileButton}>
              <Text variant="body" style={styles.fileButtonText}>
                🎥 Прикрепить видео
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {error && (
          <Text variant="error" style={styles.errorText}>
            {error}
          </Text>
        )}
      </View>
    );
  };

  const renderSelectField = () => {
    const { options = [], max_select = 1 } = parameters;

    const handleOptionSelect = (optionUuid: string) => {
      let newSelection = [...selectedOptions];

      if (max_select === 1) {
        // Single select
        newSelection = selectedOptions.includes(optionUuid) ? [] : [optionUuid];
      } else {
        // Multi select
        if (selectedOptions.includes(optionUuid)) {
          newSelection = selectedOptions.filter((id) => id !== optionUuid);
        } else {
          if (newSelection.length < max_select) {
            newSelection.push(optionUuid);
          } else {
            Alert.alert(
              "Ошибка",
              `Можно выбрать максимум ${max_select} вариантов`,
            );
            return;
          }
        }
      }

      setSelectedOptions(newSelection);
      onChange(newSelection);
    };

    return (
      <View style={styles.fieldContainer}>
        <Text variant="subtitle" style={styles.fieldTitle}>
          {title} {isRequired && <Text style={styles.required}>*</Text>}
        </Text>

        <View style={styles.optionsContainer}>
          {options.map((option) => (
            <TouchableOpacity
              key={option.uuid}
              style={[
                styles.optionButton,
                selectedOptions.includes(option.uuid) &&
                  styles.optionButtonSelected,
              ]}
              onPress={() => handleOptionSelect(option.uuid)}
            >
              <Text
                variant="body"
                style={[
                  styles.optionText,
                  selectedOptions.includes(option.uuid) &&
                    styles.optionTextSelected,
                ]}
              >
                {option.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {error && (
          <Text variant="error" style={styles.errorText}>
            {error}
          </Text>
        )}
      </View>
    );
  };

  const renderStringField = () => {
    const { regexp } = parameters;

    const handleTextChange = (text: string) => {
      // Обновляем значение
      onChange(text);

      // Валидируем по regex если указан
      if (regexp && text.length > 0) {
        if (validateByRegex(text, regexp)) {
          setStringValidationError("");
        } else {
          setStringValidationError(getValidationErrorMessage("text"));
        }
      } else if (regexp && text.length === 0) {
        // Очищаем ошибку если поле пустое
        setStringValidationError("");
      }
    };

    return (
      <View style={styles.fieldContainer}>
        <Text variant="subtitle" style={styles.fieldTitle}>
          {title} {isRequired && <Text style={styles.required}>*</Text>}
        </Text>
        <Input
          value={value || ""}
          onChangeText={handleTextChange}
          placeholder={`Введите ${title.toLowerCase()}`}
          error={error || stringValidationError}
        />
        {regexp && (
          <Text variant="caption" style={styles.regexHint}>
            Формат: {regexp}
          </Text>
        )}
      </View>
    );
  };

  const renderTextField = () => {
    const { regexp } = parameters;

    const handleTextChange = (text: string) => {
      // Обновляем значение
      onChange(text);

      // Валидируем по regex если указан
      if (regexp && text.length > 0) {
        if (validateByRegex(text, regexp)) {
          setTextValidationError("");
        } else {
          setTextValidationError(getValidationErrorMessage("text"));
        }
      } else if (regexp && text.length === 0) {
        // Очищаем ошибку если поле пустое
        setTextValidationError("");
      }
    };

    return (
      <View style={styles.fieldContainer}>
        <Text variant="subtitle" style={styles.fieldTitle}>
          {title} {isRequired && <Text style={styles.required}>*</Text>}
        </Text>
        <Input
          value={value || ""}
          onChangeText={handleTextChange}
          placeholder={`Введите ${title.toLowerCase()}`}
          error={error || textValidationError}
        />
        {regexp && (
          <Text variant="caption" style={styles.regexHint}>
            Формат: {regexp}
          </Text>
        )}
      </View>
    );
  };

  const renderCheckboxField = () => {
    return (
      <View style={styles.fieldContainer}>
        <TouchableOpacity
          style={styles.checkboxContainer}
          onPress={() => onChange(!value)}
        >
          <View style={[styles.checkbox, value && styles.checkboxChecked]}>
            {value && <Text style={styles.checkboxText}>✓</Text>}
          </View>
          <Text variant="body" style={styles.checkboxLabel}>
            {title} {isRequired && <Text style={styles.required}>*</Text>}
          </Text>
        </TouchableOpacity>
        {error && (
          <Text variant="error" style={styles.errorText}>
            {error}
          </Text>
        )}
      </View>
    );
  };

  const renderLocationField = () => {
    return (
      <View style={styles.fieldContainer}>
        <Text variant="subtitle" style={styles.fieldTitle}>
          {title} {isRequired && <Text style={styles.required}>*</Text>}
        </Text>
        <TouchableOpacity style={styles.locationButton}>
          <Text variant="body" style={styles.locationButtonText}>
            📍 Получить местоположение
          </Text>
        </TouchableOpacity>
        {error && (
          <Text variant="error" style={styles.errorText}>
            {error}
          </Text>
        )}
      </View>
    );
  };

  const renderDateField = () => {
    const formatDate = (date: string | Date) => {
      if (!date) return "";
      const d = typeof date === "string" ? new Date(date) : date;
      return d.toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    };

    const handleCalendarSelect = (date: Date) => {
      const isoDate = date.toISOString().split("T")[0];
      onChange(isoDate);
      setShowCalendar(false);
    };

    return (
      <View style={styles.fieldContainer}>
        <Text variant="subtitle" style={styles.fieldTitle}>
          {title} {isRequired && <Text style={styles.required}>*</Text>}
        </Text>

        <TouchableOpacity
          style={styles.datePickerButton}
          onPress={() => setShowCalendar(true)}
        >
          <Text variant="body" style={styles.datePickerButtonText}>
            📅 {value ? formatDate(value) : "Нажмите для выбора даты"}
          </Text>
        </TouchableOpacity>

        <Modal
          visible={showCalendar}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowCalendar(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text variant="subtitle" style={styles.modalTitle}>
                  Выберите дату
                </Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setShowCalendar(false)}
                >
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.calendarContainer}>
                <Calendar
                  value={value ? new Date(value) : new Date()}
                  onChange={handleCalendarSelect}
                  minDate={new Date(1900, 0, 1)}
                  maxDate={new Date(2100, 11, 31)}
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

  switch (type) {
    case "file":
      return renderFileField();
    case "select":
      return renderSelectField();
    case "string":
      return renderStringField();
    case "text":
      return renderTextField();
    case "checkbox":
      return renderCheckboxField();
    case "location":
      return renderLocationField();
    case "date":
      return renderDateField();
    default:
      return (
        <View style={styles.fieldContainer}>
          <Text variant="body">Неизвестный тип поля: {type}</Text>
        </View>
      );
  }
};

const styles = StyleSheet.create({
  fieldContainer: {
    marginBottom: Spacing.lg,
  },
  fieldTitle: {
    marginBottom: Spacing.sm,
    fontWeight: "500",
  },
  required: {
    color: Colors.light.error,
  },
  fileSection: {
    marginBottom: Spacing.md,
  },
  fileLabel: {
    marginBottom: Spacing.sm,
    color: Colors.light.textSecondary,
  },
  fileButton: {
    backgroundColor: Colors.light.muted,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.light.inputBorder,
    borderStyle: "dashed",
  },
  fileButtonText: {
    color: Colors.light.textSecondary,
  },
  optionsContainer: {
    gap: Spacing.sm,
  },
  optionButton: {
    backgroundColor: Colors.light.inputBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.inputBorder,
  },
  optionButtonSelected: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  optionText: {
    color: Colors.light.textPrimary,
  },
  optionTextSelected: {
    color: Colors.light.white,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    borderColor: Colors.light.inputBorder,
    marginRight: Spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  checkboxText: {
    color: Colors.light.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  checkboxLabel: {
    flex: 1,
  },
  locationButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: "center",
  },
  locationButtonText: {
    color: Colors.light.white,
    fontWeight: "500",
  },
  dateButton: {
    backgroundColor: Colors.light.inputBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.inputBorder,
    alignItems: "center",
  },
  dateButtonText: {
    color: Colors.light.textPrimary,
    fontWeight: "500",
  },
  datePicker: {
    backgroundColor: Colors.light.inputBg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.light.inputBorder,
    marginBottom: Spacing.sm,
  },
  datePickerButton: {
    backgroundColor: Colors.light.inputBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.light.inputBorder,
  },
  datePickerButtonText: {
    color: Colors.light.textPrimary,
    fontWeight: "500",
  },
  calendarButton: {
    backgroundColor: Colors.light.muted,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.light.inputBorder,
    borderStyle: "dashed",
  },
  calendarButtonText: {
    color: Colors.light.textSecondary,
    fontWeight: "500",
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
  calendar: {
    padding: Spacing.md,
  },
  calendarContainer: {
    padding: Spacing.md,
  },
  modalDatePicker: {
    backgroundColor: Colors.light.white,
  },
  errorText: {
    marginTop: Spacing.xs,
  },
  regexHint: {
    marginTop: Spacing.xs,
    color: Colors.light.textSecondary,
    fontSize: 12,
    fontStyle: "italic",
  },
});

export default DynamicField;
