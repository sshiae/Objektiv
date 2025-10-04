import { useNavigation, useRoute } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import React, { useEffect } from "react";
import { StatusBar, StyleSheet, View } from "react-native";
import { Button, SafeAreaWrapper, Text } from "../components/UI";
import Colors from "../constants/Colors";
import { BorderRadius, Shadows, Spacing } from "../constants/UI";
import { rootStore } from "../store/RootStore";

const CheckCompletionScreen: React.FC = observer(() => {
  const route = useRoute();
  const navigation = useNavigation();
  const { reviewId } = route.params as {
    reviewId: number;
  };

  const { checkCompletionStore } = rootStore;

  useEffect(() => {
    checkCompletionStore.setReviewId(reviewId);
    checkCompletionStore.initialize();
  }, [reviewId, checkCompletionStore]);

  const handleReturnToChecks = () => {
    navigation.navigate("ChecksList" as never);
  };

  if (checkCompletionStore.networkError) {
    return (
      <SafeAreaWrapper>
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
            Завершение
          </Text>
        </View>

        {/* Success Content */}
        <View style={styles.content}>
          {/* Success Icon */}
          <View style={styles.successIconContainer}>
            <View style={styles.successIcon}>
              <Text style={styles.successCheckmark}>✓</Text>
            </View>
          </View>

          {/* Success Message */}
          <Text variant="h2" style={styles.successTitle}>
            Шаги успешно завершены
          </Text>

          <Text variant="body" style={styles.successDescription}>
            Менеджер обработает данные, полученные из шагов. Можете вернуться к
            списку других проверок.
          </Text>

          {/* Action Button */}
          <Button
            title="Вернуться к проверкам"
            onPress={handleReturnToChecks}
            style={styles.returnButton}
            loading={checkCompletionStore.loading}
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
  successCheckmark: {
    fontSize: 48,
    color: Colors.light.white,
    fontWeight: "bold",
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
