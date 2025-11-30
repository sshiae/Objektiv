import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Button, SafeAreaWrapper, Text } from "../../components/UI";
import Colors from "../../constants/Colors";
import { BorderRadius, Shadows, Spacing } from "../../constants/UI";
import { rootStore } from "../../store/RootStore";

const CheckCompletionScreen: React.FC = observer(() => {
  const route = useRoute();
  const navigation = useNavigation<any>();
  const { reviewId } = route.params as {
    reviewId: number;
  };

  const { checkCompletionStore } = rootStore;

  useEffect(() => {
    checkCompletionStore.setReviewId(reviewId);
    checkCompletionStore.initialize();
  }, [reviewId, checkCompletionStore]);

  const handleComplete = React.useCallback(async () => {
    const success = await checkCompletionStore.completeReview();
    if (success) {
      await rootStore.checksStore.refreshReview(reviewId);
      rootStore.checksStore.updateSyncStatus();
    }
  }, [checkCompletionStore, reviewId]);

  const handleReturnToChecks = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: "ChecksList" }],
    });
  };

  if (checkCompletionStore.networkError) {
    return (
      <SafeAreaWrapper backgroundColor={Colors.light.inputBgAlt}>
        <View style={styles.errorContainer}>
          <Text variant="small" style={styles.errorText}>
            {checkCompletionStore.networkError}
          </Text>
          <Button
            title="Повторить"
            onPress={checkCompletionStore.retry}
            style={styles.retryButton}
            variant="secondary"
          />
        </View>
      </SafeAreaWrapper>
    );
  }

  const isCompleted = checkCompletionStore.isCompleted;
  const titleText = isCompleted
    ? "Шаги успешно завершены"
    : "Готовы завершить проверку?";
  const descriptionText = isCompleted
    ? "Менеджер обработает данные, полученные из шагов. Можете вернуться к списку других проверок."
    : "Нажмите «Завершить», чтобы отправить данные и перевести проверку в статус загрузки.";
  const primaryButtonTitle = isCompleted
    ? "Вернуться к проверкам"
    : checkCompletionStore.loading
    ? "Завершаем..."
    : "Завершить";
  const primaryButtonAction = isCompleted
    ? handleReturnToChecks
    : handleComplete;

  return (
    <SafeAreaWrapper backgroundColor={Colors.light.inputBgAlt}>
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.successIconContainer}>
            <View style={styles.successIcon}>
              <Ionicons
                name="checkmark-sharp"
                size={72}
                color={Colors.light.white}
              />
            </View>
          </View>

          <Text variant="h2" style={styles.successTitle}>
            {titleText}
          </Text>

          <Text variant="body" style={styles.successDescription}>
            {descriptionText}
          </Text>

          <Button
            title={primaryButtonTitle}
            onPress={primaryButtonAction}
            style={styles.returnButton}
            disabled={!isCompleted && checkCompletionStore.loading}
          />
        </View>
      </View>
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
  headerTitle: {
    textAlign: "center",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  successIconContainer: {
    marginBottom: Spacing.xxxl,
  },
  successIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.light.primary,
    justifyContent: "center",
    alignItems: "center",
    ...Shadows.lg,
  },
  successTitle: {
    textAlign: "center",
    marginBottom: Spacing.lg,
    color: Colors.light.textPrimary,
  },
  successDescription: {
    textAlign: "center",
    marginBottom: Spacing.xxxl,
    color: Colors.light.textSecondary,
    lineHeight: 24,
  },
  returnButton: {
    width: "100%",
    maxWidth: 300,
  },
  errorContainer: {
    marginTop: Spacing.lg,
    alignItems: "center",
  },
  errorText: {
    color: Colors.light.error,
    textAlign: "center",
    marginBottom: Spacing.md,
  },
  retryButton: {
    width: "100%",
    maxWidth: 200,
  },
  bottomNavigation: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    backgroundColor: Colors.light.white,
    borderTopWidth: 1,
    borderTopColor: Colors.light.inputBorder,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  navItemActive: {
    backgroundColor: Colors.light.primary,
    borderRadius: BorderRadius.md,
  },
  navItemText: {
    color: Colors.light.textSecondary,
  },
  navItemTextActive: {
    color: Colors.light.white,
    fontWeight: "600",
  },
});

export default CheckCompletionScreen;
