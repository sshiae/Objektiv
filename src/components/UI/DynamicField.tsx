import MediaManager, {
  EncryptedMediaItem,
} from "@/src/services/media/MediaManager";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { FieldParameters, FieldType } from "../../@types/graphql/Types";
import Colors from "../../constants/Colors";
import { BorderRadius, Spacing } from "../../constants/UI";
import {
  getValidationErrorMessage,
  validateByRegex,
} from "../../utils/ValidationUtils";
import { AppAlert, Calendar, Input, Text } from "../UI";

interface DynamicFieldProps {
  type: FieldType;
  title: string;
  parameters: FieldParameters;
  isRequired: boolean;
  fieldId?: string;
  context?: { reviewId: number; sectionId: number; stepIndex: number };
  value?: any;
  onChange: (value: any) => void;
  error?: string;
}

const DynamicField: React.FC<DynamicFieldProps> = ({
  type,
  title,
  parameters,
  isRequired,
  fieldId,
  context,
  value,
  onChange,
  error,
}) => {
  const navigation = useNavigation<any>();
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [stringValidationError, setStringValidationError] =
    useState<string>("");
  const [textValidationError, setTextValidationError] = useState<string>("");
  const [showCalendar, setShowCalendar] = useState(false);
  const [media, setMedia] = useState<EncryptedMediaItem[]>([]);

  useEffect(() => {
    console.log("[DynamicField] mount", {
      type,
      title,
      isRequired,
      fieldId,
      context,
      parameters,
      initialValue: value,
    });
  }, [type, title, isRequired, fieldId, context, parameters, value]);

  useEffect(() => {
    console.log("[DynamicField] value changed", { fieldId, type, value });
  }, [value, fieldId, type]);

  const loadMedia = useCallback(async (): Promise<
    EncryptedMediaItem[] | void
  > => {
    if (!context || !fieldId) return;
    const fieldKey = MediaManager.buildFieldKey({
      reviewId: context.reviewId,
      sectionId: context.sectionId,
      stepIndex: context.stepIndex,
      fieldId,
    });
    console.log("[DynamicField] loadMedia:start", {
      fieldKey,
      fieldId,
      context,
    });
    const list = await MediaManager.listItems(fieldKey);
    setMedia(list);
    console.log("[DynamicField] loadMedia:done", {
      fieldKey,
      items: list.length,
    });
    return list;
  }, [context, fieldId]);

  // Initial and focus-based reload handled via useFocusEffect below

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const list = (await loadMedia()) as EncryptedMediaItem[] | void;
        if (!list) return;
        // Sync form value if changed (without causing loops)
        try {
          const nextIds = list.map((i) => i.id);
          const prevIds: string[] = Array.isArray(value)
            ? (value as string[])
            : [];
          const equal =
            prevIds.length === nextIds.length &&
            prevIds.every((id, idx) => id === nextIds[idx]);
          if (!equal) {
            onChange(nextIds);
          }
        } catch {}
      })();
      return () => {};
    }, [loadMedia])
  );

  const Thumbnail: React.FC<{
    item: EncryptedMediaItem;
    onDelete: () => void;
  }> = ({ item, onDelete }) => {
    const [uri, setUri] = useState<string>("");
    const [opening, setOpening] = useState<boolean>(false);
    useEffect(() => {
      let mounted = true;
      (async () => {
        try {
          const previewUri = await MediaManager.getPreviewUri(item);
          if (mounted) setUri(previewUri);
        } catch (e) {
          console.warn("Preview error", e);
        }
      })();
      return () => {
        mounted = false;
      };
    }, [item]);
    return (
      <TouchableOpacity
        style={styles.thumbItem}
        onPress={async () => {
          if (!context || !fieldId) return;
          try {
            setOpening(true);
            console.log("[DynamicField] thumbnail:open", {
              itemId: item.id,
              fieldId,
              context,
            });
            const fullUri = await MediaManager.getFullResUri(item);
            navigation.navigate("PhotoPreview", {
              reviewId: context.reviewId,
              sectionId: context.sectionId,
              stepIndex: context.stepIndex,
              fieldId,
              fileUri: fullUri,
              replaceItemId: item.id,
            });
          } catch (_e) {
            // Fallback to current preview uri if full-res fails
            navigation.navigate("PhotoPreview", {
              reviewId: context.reviewId,
              sectionId: context.sectionId,
              stepIndex: context.stepIndex,
              fieldId,
              fileUri: uri,
              replaceItemId: item.id,
            });
          } finally {
            setOpening(false);
          }
        }}
        onLongPress={async () => {
          try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          } catch {}
          AppAlert.alert({
            type: "warning",
            title: "Удалить фото?",
            message: "Это действие нельзя отменить.",
            buttons: [
              { text: "Отмена", variant: "primary" },
              {
                text: "Удалить",
                variant: "primary",
                onPress: onDelete,
              },
            ],
          });
        }}
        disabled={opening}
        activeOpacity={0.8}
      >
        {!!uri && (
          <Image
            source={{ uri }}
            style={styles.thumbImage}
            contentFit="cover"
          />
        )}
        {opening && (
          <View style={styles.thumbLoadingOverlay}>
            <ActivityIndicator size="small" color={Colors.light.white} />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderFileField = () => {
    const fileType =
      JSON.parse(parameters as any).fileType ||
      JSON.parse(parameters as any).file_type;
    console.log("[DynamicField] file:render", { fileType, parameters });
    return (
      <View style={styles.fieldContainer}>
        <Text variant="subtitle" style={styles.fieldTitle}>
          {title} {isRequired && <Text style={styles.required}>*</Text>}
        </Text>

        {fileType?.photo && (
          <View style={styles.fileSection}>
            <Text variant="body" style={styles.fileLabel}>
              Фотографии ({fileType.photo.min}-{fileType.photo.max} шт.)
            </Text>
            <TouchableOpacity
              style={styles.fileButton}
              onPress={() =>
                context &&
                fieldId &&
                navigation.navigate("Camera", {
                  reviewId: context.reviewId,
                  sectionId: context.sectionId,
                  stepIndex: context.stepIndex,
                  fieldId,
                })
              }
            >
              <Text variant="body" style={styles.fileButtonText}>
                📷 Прикрепить фото
              </Text>
            </TouchableOpacity>
            {media.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.thumbsRow}
              >
                {media.map((m) => (
                  <Thumbnail
                    key={m.id}
                    item={m}
                    onDelete={async () => {
                      if (!context || !fieldId) return;
                      console.log("[DynamicField] media:remove", {
                        itemId: m.id,
                        fieldId,
                        context,
                      });
                      const fieldKey = MediaManager.buildFieldKey({
                        reviewId: context.reviewId,
                        sectionId: context.sectionId,
                        stepIndex: context.stepIndex,
                        fieldId,
                      });
                      await MediaManager.removeItem({ fieldKey, itemId: m.id });
                      const list = await MediaManager.listItems(fieldKey);
                      setMedia(list);
                      onChange(list.map((i: EncryptedMediaItem) => i.id));
                    }}
                  />
                ))}
              </ScrollView>
            )}
          </View>
        )}

        {fileType?.video && (
          <View style={styles.fileSection}>
            <Text variant="body" style={styles.fileLabel}>
              Видео ({fileType.video.min}-{fileType.video.max} шт.,
              {fileType.video.durationMin ?? fileType.video.duration_min}-
              {fileType.video.durationMax ?? fileType.video.duration_max} сек.)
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
    const options = (parameters as any).options || [];
    const maxSelect =
      (parameters as any).maxSelect ?? (parameters as any).max_select ?? 1;

    const handleOptionSelect = (optionUuid: string) => {
      let newSelection = [...selectedOptions];

      if (maxSelect === 1) {
        newSelection = selectedOptions.includes(optionUuid) ? [] : [optionUuid];
      } else {
        if (selectedOptions.includes(optionUuid)) {
          newSelection = selectedOptions.filter((id) => id !== optionUuid);
        } else {
          if (newSelection.length < maxSelect) {
            newSelection.push(optionUuid);
          } else {
            AppAlert.alert({
              type: "warning",
              title: "Ошибка",
              message: `Можно выбрать максимум ${maxSelect} вариантов`,
            });
            return;
          }
        }
      }

      console.log("[DynamicField] select:change", {
        fieldId,
        clicked: optionUuid,
        maxSelect,
        prev: selectedOptions,
        next: newSelection,
      });
      setSelectedOptions(newSelection);
      onChange(newSelection);
    };

    return (
      <View style={styles.fieldContainer}>
        <Text variant="subtitle" style={styles.fieldTitle}>
          {title} {isRequired && <Text style={styles.required}>*</Text>}
        </Text>

        <View style={styles.optionsContainer}>
          {options.map((option: any) => (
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
      const valid = regexp ? validateByRegex(text, regexp) : true;
      console.log("[DynamicField] string:change", {
        fieldId,
        text,
        regexp,
        valid,
      });
      onChange(text);

      if (regexp && text.length > 0) {
        if (valid) {
          setStringValidationError("");
        } else {
          setStringValidationError(getValidationErrorMessage("text"));
        }
      } else if (regexp && text.length === 0) {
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
      const valid = regexp ? validateByRegex(text, regexp) : true;
      console.log("[DynamicField] text:change", {
        fieldId,
        text,
        regexp,
        valid,
      });
      onChange(text);

      if (regexp && text.length > 0) {
        if (valid) {
          setTextValidationError("");
        } else {
          setTextValidationError(getValidationErrorMessage("text"));
        }
      } else if (regexp && text.length === 0) {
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
          onPress={() => {
            console.log("[DynamicField] checkbox:toggle", {
              fieldId,
              prev: !!value,
              next: !value,
            });
            onChange(!value);
          }}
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
      console.log("[DynamicField] date:select", { fieldId, isoDate });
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
          onPress={() => {
            console.log("[DynamicField] date:open", { fieldId });
            setShowCalendar(true);
          }}
        >
          <Text variant="body" style={styles.datePickerButtonText}>
            📅 {value ? formatDate(value) : "Нажмите для выбора даты"}
          </Text>
        </TouchableOpacity>

        <Modal
          visible={showCalendar}
          transparent={true}
          animationType="slide"
          onRequestClose={() => {
            console.log("[DynamicField] date:close", { fieldId });
            setShowCalendar(false);
          }}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text variant="subtitle" style={styles.modalTitle}>
                  Выберите дату
                </Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => {
                    console.log("[DynamicField] date:close", { fieldId });
                    setShowCalendar(false);
                  }}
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
  thumbsRow: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  thumbItem: {
    width: 80,
    height: 80,
    marginRight: Spacing.sm,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    position: "relative",
    backgroundColor: Colors.light.inputBg,
    borderWidth: 1,
    borderColor: Colors.light.inputBorder,
  },
  thumbImage: {
    width: "100%",
    height: "100%",
  },
  thumbLoadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  thumbRemove: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  thumbRemoveText: {
    color: Colors.light.white,
    fontSize: 12,
    fontWeight: "bold",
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
