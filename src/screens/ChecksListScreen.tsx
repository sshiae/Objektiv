import { useNavigation } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import React, { useEffect } from "react";
import {
  Alert,
  FlatList,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Review, ReviewStatus } from "../@types/graphql/CheckTypes";
import {
  BottomNavigation,
  Button,
  Card,
  SafeAreaWrapper,
  StatusButton,
  SyncStatus,
  Text,
} from "../components/UI";
import Colors from "../constants/Colors";
import { BorderRadius, Spacing } from "../constants/UI";
import ChecksService from "../services/ChecksService";
import { useStore } from "../store";

const statusFilters: { key: ReviewStatus | "all"; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "requested", label: "Назначена" },
  { key: "in_progress", label: "В работе" },
  { key: "uploading", label: "Загружается" },
  { key: "uploaded", label: "Готова к проверке" },
  { key: "denied", label: "Отклонено" },
  { key: "confirmed", label: "Принято" },
  { key: "returned", label: "На доработку" },
];

const getStatusColor = (status: ReviewStatus): string => {
  switch (status) {
    case "requested":
      return "#fbbf24"; // yellow
    case "in_progress":
      return "#10b981"; // green
    case "uploading":
      return "#3b82f6"; // blue
    case "uploaded":
      return "#8b5cf6"; // purple
    case "denied":
      return "#ef4444"; // red
    case "confirmed":
      return "#10b981"; // green
    case "returned":
      return "#f59e0b"; // orange
    default:
      return "#6b7280"; // gray
  }
};

const getStatusLabel = (status: ReviewStatus): string => {
  switch (status) {
    case "requested":
      return "Назначена";
    case "in_progress":
      return "В работе";
    case "uploading":
      return "Загружается";
    case "uploaded":
      return "Готова к проверке";
    case "denied":
      return "Отклонено";
    case "confirmed":
      return "Принято";
    case "returned":
      return "На доработку";
    default:
      return status;
  }
};

interface CheckItemProps {
  review: Review;
  onPress: (review: Review) => void;
  onStatusChange: (reviewId: number, newStatus: ReviewStatus) => void;
}

const CheckItem: React.FC<CheckItemProps> = ({
  review,
  onPress,
  onStatusChange,
}) => {
  const statusColor = getStatusColor(review.status);
  const statusLabel = getStatusLabel(review.status);
  const canInteract = ChecksService.canUserInteractWithReview(review.id);
  const isBlocked = !canInteract && review.status !== "requested";

  return (
    <TouchableOpacity onPress={() => onPress(review)}>
      <Card style={[styles.checkCard, isBlocked && styles.blockedCard]}>
        <Text
          variant="h3"
          style={[styles.checkTitle, isBlocked && styles.blockedText]}
        >
          {review.template?.title}
        </Text>
        <Text
          variant="body"
          style={[styles.checkDescription, isBlocked && styles.blockedText]}
        >
          {review.object?.objectType?.title}
        </Text>
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text variant="small" style={styles.statusText}>
              {statusLabel}
            </Text>
          </View>
          {isBlocked && (
            <View style={styles.blockedBadge}>
              <Text variant="small" style={styles.blockedBadgeText}>
                Заблокировано
              </Text>
            </View>
          )}
        </View>

        {/* Кнопка статуса */}
        <View style={styles.statusButtonContainer}>
          <StatusButton
            reviewId={review.id}
            currentStatus={review.status}
            onStatusChange={onStatusChange}
            disabled={isBlocked}
          />
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const ChecksListScreen = observer(() => {
  const { checksStore } = useStore();
  const navigation = useNavigation<any>();

  useEffect(() => {
    checksStore.initialize();
  }, [checksStore]);

  const handleCheckPress = async (review: Review) => {
    console.log("handleCheckPress invoked for review:", review);

    const canInteract = ChecksService.canUserInteractWithReview(review.id);
    console.log("canInteract:", canInteract, "review.status:", review.status);

    if (!canInteract && review.status !== "requested") {
      console.log("Review is blocked. Showing alert.");
      Alert.alert("Проверка заблокирована. Сначала переведите её в работу.");
      return;
    }

    try {
      const reviewData = await ChecksService.getReviewById(review.id);
      console.log("Fetched reviewData:", reviewData);

      if (!reviewData) {
        console.log("reviewData is null or undefined. Exiting handler.");
        return;
      }

      if (reviewData.template?.steps && reviewData.template.steps.length > 0) {
        const steps = reviewData.template.steps;
        const hasParentSteps = steps.some(
          (step) => step.parentReviewTemplateStepId,
        );
        console.log(
          "reviewData.template.steps exists. hasParentSteps:",
          hasParentSteps,
        );

        if (hasParentSteps) {
          console.log("Navigating to CheckSections", {
            reviewId: review.id,
            reviewTitle: review.template?.title,
          });
          navigation.navigate("CheckSections", {
            reviewId: review.id,
            reviewTitle: review.template?.title,
          });
        } else {
          console.log("Navigating to CheckStep without sections", {
            reviewId: review.id,
            sectionId: 0,
            stepIndex: 0,
          });
          navigation.navigate("CheckStep", {
            reviewId: review.id,
            sectionId: 0,
            stepIndex: 0,
          });
        }
      } else if (reviewData.steps && reviewData.steps.length > 0) {
        console.log(
          "reviewData.steps exists but no template.steps. Navigating to CheckStep.",
          {
            reviewId: review.id,
            sectionId: 0,
            stepIndex: 0,
          },
        );
        navigation.navigate("CheckStep", {
          reviewId: review.id,
          sectionId: 0,
          stepIndex: 0,
        });
      } else {
        console.log("No steps found in reviewData.");
      }
    } catch (error) {
      console.error("Error loading review data:", error);
    }
  };

  const handleStatusChange = async (
    reviewId: number,
    newStatus: ReviewStatus,
  ) => {
    try {
      await checksStore.updateReviewStatus(reviewId, newStatus);
    } catch (error) {
      console.error("Error changing review status:", error);
    }
  };

  const renderFilterButton = (filter: {
    key: ReviewStatus | "all";
    label: string;
  }) => {
    const isSelected = checksStore.selectedFilter === filter.key;

    return (
      <TouchableOpacity
        key={filter.key}
        style={[styles.filterButton, isSelected && styles.filterButtonSelected]}
        onPress={() => checksStore.setSelectedFilter(filter.key)}
      >
        <Text
          variant="small"
          style={[
            styles.filterButtonText,
            isSelected && styles.filterButtonTextSelected,
          ]}
        >
          {filter.label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderCheckItem = ({ item }: { item: Review }) => (
    <CheckItem
      review={item}
      onPress={handleCheckPress}
      onStatusChange={handleStatusChange}
    />
  );

  if (checksStore.loading) {
    return (
      <SafeAreaWrapper>
        <View style={styles.container}>
          <StatusBar
            barStyle="dark-content"
            backgroundColor={Colors.light.white}
          />
          <View style={styles.center}>
            <Text variant="body">Загрузка...</Text>
          </View>
        </View>
      </SafeAreaWrapper>
    );
  }

  if (checksStore.networkError) {
    return (
      <SafeAreaWrapper>
        <View style={styles.container}>
          <StatusBar
            barStyle="dark-content"
            backgroundColor={Colors.light.white}
          />
          <View style={styles.center}>
            <Text variant="body" style={styles.errorText}>
              {checksStore.networkError}
            </Text>
            <Button
              title="Повторить"
              onPress={checksStore.retry}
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

        {/* Filter Section */}
        <View style={styles.filterSection}>
          <Text variant="subtitle" style={styles.filterTitle}>
            Фильтр по статусу
          </Text>
          <View style={styles.filterButtons}>
            {statusFilters.map(renderFilterButton)}
          </View>
        </View>

        {/* Sync Status */}
        <SyncStatus
          onForceSync={() => checksStore.forceRefresh()}
          onClearCache={() => ChecksService.clearCache()}
        />

        {/* Checks List */}
        <FlatList
          data={checksStore.reviews}
          renderItem={renderCheckItem}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
        />
      </View>

      {/* Bottom Navigation */}
      <BottomNavigation
        items={[
          { label: "Label" },
          { label: "Проверки", isActive: true },
          { label: "Label" },
        ]}
      />
    </SafeAreaWrapper>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xxxl,
  },
  filterSection: {
    paddingBottom: Spacing.lg,
  },
  headerTitle: {
    textAlign: "center",
  },
  filterTitle: {
    marginBottom: Spacing.md,
  },
  filterButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  filterButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.light.muted,
    borderWidth: 1,
    borderColor: Colors.light.inputBorder,
  },
  filterButtonSelected: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  filterButtonText: {
    color: Colors.light.textSecondary,
  },
  filterButtonTextSelected: {
    color: Colors.light.white,
  },
  checkCard: {
    marginBottom: Spacing.md,
  },
  checkTitle: {
    marginBottom: Spacing.sm,
  },
  checkDescription: {
    marginBottom: Spacing.md,
    color: Colors.light.textSecondary,
  },
  statusContainer: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: Spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    color: Colors.light.white,
    fontWeight: "500",
  },
  statusButtonContainer: {
    alignItems: "flex-end",
  },
  blockedCard: {
    opacity: 0.6,
    backgroundColor: Colors.light.muted,
  },
  blockedText: {
    color: Colors.light.textSecondary,
  },
  blockedBadge: {
    marginLeft: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    backgroundColor: "#ef4444", // red
  },
  blockedBadgeText: {
    color: Colors.light.white,
    fontWeight: "500",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  errorText: {
    textAlign: "center",
    marginBottom: Spacing.lg,
  },
  retryButton: {
    marginTop: Spacing.md,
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

export default ChecksListScreen;
