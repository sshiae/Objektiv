import { useNavigation, useRoute } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import React, { useEffect } from "react";
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { ReviewTemplateField } from "../@types/graphql/CheckTypes";
import { DynamicField } from "../components/DynamicFields";
import { Button, SafeAreaWrapper, Text } from "../components/UI";
import Colors from "../constants/Colors";
import { Spacing } from "../constants/UI";
import { useStore } from "../store";

const CheckStepScreen = observer(() => {
  const { checkStepStore } = useStore();
  const route = useRoute();
  const navigation = useNavigation();
  const { reviewId, sectionId, stepIndex } = route.params as {
    reviewId: number;
    sectionId: number;
    stepIndex: number;
  };

  useEffect(() => {
    checkStepStore.setStepData(reviewId, sectionId, stepIndex);
    checkStepStore.initialize();
  }, [checkStepStore, reviewId, sectionId, stepIndex]);

  const handleFieldChange = (fieldId: string, value: any) => {
    checkStepStore.setFieldValue(fieldId, value);
  };

  const handleNext = async () => {
    if (!checkStepStore.validateForm()) {
      return;
    }

    try {
      // TODO: Добавить сохранение данных шага
      // await checkStepStore.saveStepData();

      if (stepIndex < checkStepStore.totalSteps - 1) {
        (navigation as any).navigate("CheckStep", {
          reviewId,
          sectionId,
          stepIndex: stepIndex + 1,
        });
      } else {
        (navigation as any).navigate("CheckCompletion", { reviewId });
      }
    } catch (error) {
      console.error("Ошибка при переходе на следующий шаг:", error);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      (navigation as any).navigate("CheckStep", {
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
        />,
      );
    }
    return dots;
  };

  if (checkStepStore.loading) {
    return (
      <SafeAreaWrapper>
        <View style={styles.container}>
          <StatusBar
            barStyle="dark-content"
            backgroundColor={Colors.light.white}
          />
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <Text variant="body" style={styles.backButtonText}>
                ← Назад
              </Text>
            </TouchableOpacity>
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
      <SafeAreaWrapper>
        <View style={styles.container}>
          <StatusBar
            barStyle="dark-content"
            backgroundColor={Colors.light.white}
          />
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <Text variant="body" style={styles.backButtonText}>
                ← Назад
              </Text>
            </TouchableOpacity>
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

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={Colors.light.white}
        />

        {/* Header */}
        <View style={styles.header}>
          <Text variant="h1" style={styles.headerTitle}>
            Шаг {stepIndex + 1} из {checkStepStore.totalSteps}
          </Text>
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <View style={styles.progressDots}>{renderProgressDots()}</View>
        </View>

        {/* Form Fields */}
        <ScrollView
          style={styles.formContainer}
          showsVerticalScrollIndicator={false}
        >
          {checkStepStore.stepData?.fields.map((field: ReviewTemplateField) => (
            <DynamicField
              key={field.id}
              type={field.type as any}
              title={field.title}
              parameters={field.parameters}
              isRequired={field.is_required}
              value={checkStepStore.formData[field.id]}
              onChange={(value) =>
                handleFieldChange(field.id.toString(), value)
              }
              error={checkStepStore.errors[field.id]}
            />
          ))}
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Button
            title="Назад"
            variant="secondary"
            onPress={handleBack}
            style={styles.backButtonAction}
          />
          <Button
            title="Дальше"
            onPress={handleNext}
            style={styles.nextButton}
          />
        </View>
      </View>
    </SafeAreaWrapper>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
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
