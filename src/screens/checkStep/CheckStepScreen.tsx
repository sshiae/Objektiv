import { useNavigation, useRoute } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import React, { useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ReviewTemplateField } from "../../@types/graphql/Types";
import DismissKeyboardView from "../../components/DismissKeyboardView";
import {
  BackButton,
  Button,
  DynamicField,
  SafeAreaWrapper,
  Text,
} from "../../components/UI";
import Colors from "../../constants/Colors";
import { Spacing } from "../../constants/UI";
import ReviewSectionsService from "../../services/checks/CheckSectionsService";
import ChecksService from "../../services/checks/ChecksService";
import { useStore } from "../../store";

const CheckStepScreen = observer(() => {
  const { checkStepStore } = useStore();
  const route = useRoute();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { reviewId, sectionId, stepIndex } = route.params as {
    reviewId: number;
    sectionId: number;
    stepIndex: number;
  };
  const isLastStep = stepIndex >= checkStepStore.totalSteps - 1;

  useEffect(() => {
    checkStepStore.setStepData(reviewId, sectionId, stepIndex);
    checkStepStore.initialize();
    return () => {
      checkStepStore.saveFormDataLocally();
    };
  }, [reviewId, sectionId, stepIndex]);

  const handleFieldChange = (fieldId: string, value: any) => {
    checkStepStore.setFieldValue(fieldId, value);
  };

  const handleNext = async () => {
    if (!checkStepStore.validateForm()) {
      return;
    }

    try {
      await checkStepStore.saveStepData();

      const cached = await ReviewSectionsService.ensureSectionsCached(reviewId);
      const currentSection =
        cached.sections.find((s) => s.id === sectionId) || cached.sections[0];
      const nextCompletedSteps = Math.max(
        currentSection?.completedSteps || 0,
        stepIndex + 1
      );

      ReviewSectionsService.updateCompletedSteps(
        reviewId,
        currentSection?.id ?? 0,
        nextCompletedSteps
      );

      const updated = ReviewSectionsService.getCachedSections(reviewId);
      const allSectionsCompleted = Boolean(
        updated?.sections.every(
          (s) => (s.completedSteps || 0) >= (s.totalSteps || 0)
        )
      );

      if (allSectionsCompleted) {
        navigation.navigate("CheckCompletion", { reviewId });
        return;
      }

      if (stepIndex < checkStepStore.totalSteps - 1) {
        navigation.navigate("CheckStep", {
          reviewId,
          sectionId,
          stepIndex: stepIndex + 1,
        });
      } else {
        const review = await ChecksService.getReviewById(reviewId);
        navigation.navigate("CheckSections", {
          reviewId,
          reviewTitle: review?.template?.title ?? "",
        });
      }
    } catch (error) {
      console.error("Error moving to the next step:", error);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      navigation.navigate("CheckStep", {
        reviewId,
        sectionId,
        stepIndex: stepIndex - 1,
      });
    } else {
      navigation.goBack();
    }
  };

  const renderProgressDots = () => {
    const dots = [];
    for (let i = 0; i < checkStepStore.totalSteps; i++) {
      dots.push(
        <View
          key={i}
          style={[
            styles.progressDot,
            i <= stepIndex && styles.progressDotActive,
          ]}
        />
      );
    }
    return dots;
  };

  if (checkStepStore.loading) {
    return (
      <SafeAreaWrapper backgroundColor={Colors.light.inputBgAlt}>
        <View style={styles.container}>
          <View style={styles.header}>
            <BackButton
              onPress={handleBack}
              style={styles.backButton}
              textStyle={styles.backButtonText}
            />
            <Text variant="h1" style={styles.headerTitle}>
              Шаг {stepIndex + 1} из {checkStepStore.totalSteps}
            </Text>
          </View>
          <View style={styles.center}>
            <Text variant="body">Загрузка...</Text>
          </View>
        </View>
      </SafeAreaWrapper>
    );
  }

  if (checkStepStore.networkError || !checkStepStore.stepData) {
    return (
      <SafeAreaWrapper backgroundColor={Colors.light.inputBgAlt}>
        <View style={styles.container}>
          <View style={styles.header}>
            <BackButton
              onPress={handleBack}
              style={styles.backButton}
              textStyle={styles.backButtonText}
            />
            <Text variant="h1" style={styles.headerTitle}>
              Ошибка
            </Text>
          </View>
          <View style={styles.center}>
            <Text variant="body" style={styles.errorText}>
              {checkStepStore.networkError || "Шаг не найден"}
            </Text>
            <Button
              title="Повторить"
              onPress={checkStepStore.retry}
              style={styles.retryButton}
            />
          </View>
        </View>
      </SafeAreaWrapper>
    );
  }

  const FOOTER_HEIGHT = Spacing.lg * 2 + 48; // padding vertical + button height

  return (
    <SafeAreaWrapper backgroundColor={Colors.light.inputBgAlt}>
      <DismissKeyboardView style={styles.container}>
        <View style={styles.header}>
          <Text variant="h1" style={styles.headerTitle}>
            Шаг {stepIndex + 1} из {checkStepStore.totalSteps}
          </Text>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressDots}>{renderProgressDots()}</View>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
          keyboardVerticalOffset={insets.top + 16}
        >
          <ScrollView
            style={styles.formContainer}
            contentContainerStyle={{
              paddingBottom: FOOTER_HEIGHT + insets.bottom,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {checkStepStore.stepData?.fields.map(
              (field: ReviewTemplateField) => {
                const fid = field.id.toString();
                const fval = checkStepStore.formData[fid];
                console.log("[CheckStepScreen.renderField]", {
                  id: fid,
                  type: field.type,
                  hasValue: fval !== undefined && fval !== null,
                  valuePreview:
                    typeof fval === "string"
                      ? fval
                      : Array.isArray(fval)
                      ? `array[len=${fval.length}]`
                      : typeof fval,
                });
                return (
                  <DynamicField
                    key={fid}
                    type={field.type as any}
                    title={field.title}
                    parameters={field.parameters}
                    isRequired={field.isRequired}
                    fieldId={fid}
                    context={{ reviewId, sectionId, stepIndex }}
                    value={fval}
                    onChange={(value) => handleFieldChange(fid, value)}
                    error={checkStepStore.errors[fid]}
                  />
                );
              }
            )}
          </ScrollView>
        </KeyboardAvoidingView>

        <View
          style={[
            styles.buttonContainer,
            {
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              paddingBottom: Spacing.lg + insets.bottom,
              backgroundColor: Colors.light.inputBgAlt,
            },
          ]}
        >
          <Button
            title="Назад"
            variant="secondary"
            onPress={handleBack}
            style={styles.backButtonAction}
          />
          <Button
            title={isLastStep ? "Завершить" : "Дальше"}
            onPress={handleNext}
            style={styles.nextButton}
          />
        </View>
      </DismissKeyboardView>
    </SafeAreaWrapper>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.inputBgAlt,
  },
  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.lg,
  },
  backButton: {
    marginBottom: Spacing.md,
  },
  backButtonText: {
    color: Colors.light.primary,
    fontWeight: "500",
  },
  headerTitle: {
    textAlign: "center",
  },
  progressContainer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  progressDots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.light.inputBorder,
  },
  progressDotActive: {
    backgroundColor: Colors.light.primary,
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  buttonContainer: {
    flexDirection: "row",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    gap: Spacing.md,
  },
  backButtonAction: {
    flex: 1,
  },
  nextButton: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  errorText: {
    textAlign: "center",
    color: Colors.light.error,
    marginBottom: Spacing.lg,
  },
  retryButton: {
    marginTop: Spacing.md,
  },
});

export default CheckStepScreen;
