import { useNavigation } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import React, { useCallback, useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Review, ReviewStatus } from "../../@types/graphql/Types";
import {
  AppAlert,
  Button,
  SafeAreaWrapper,
  SyncStatus,
  Text,
} from "../../components/UI";
import Colors from "../../constants/Colors";
import { BorderRadius, Spacing } from "../../constants/UI";
import ReviewSectionsService from "../../services/checks/CheckSectionsService";
import ChecksService from "../../services/checks/ChecksService";
import { useStore } from "../../store";
import CheckItem from "./CheckItem";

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

const ChecksListScreen = observer(() => {
  const { checksStore } = useStore();
  const navigation = useNavigation<any>();

  useEffect(() => {
    checksStore.initialize();
  }, [checksStore]);

  const handleCheckPress = useCallback(
    async (review: Review) => {
      console.log("handleCheckPress invoked for review:", review);

      if (review.status === "requested") {
        console.log("Review is uploaded. Showing alert.");
        AppAlert.alert({
          type: "info",
          title: "Информация",
          message: "Для взаимодействия с проверкой, переведите её в работу.",
        });
        return;
      }

      if (review.status !== "in_progress") {
        console.log("Review is blocked. Showing alert.");
        AppAlert.alert({
          type: "error",
          title: "Ошибка",
          message:
            "Проверка заблокирована. Нет возможности взаимодействовать с ней.",
        });
        return;
      }

      try {
        const reviewData = await ChecksService.getReviewById(review.id);
        console.log("Fetched reviewData:", reviewData);

        if (!reviewData) {
          console.log("reviewData is null or undefined. Exiting handler.");
          return;
        }

        const { hasSections } =
          await ReviewSectionsService.ensureSectionsCached(review.id);

        if (hasSections) {
          console.log("Navigating to CheckSections", {
            reviewId: review.id,
            reviewTitle: review.template?.title,
          });
          navigation.navigate("CheckSections", {
            reviewId: review.id,
            reviewTitle: review.template?.title,
          });
        } else {
          console.log(
            "Navigating to CheckStep without sections (synthetic section)",
            {
              reviewId: review.id,
              sectionId: 0,
              stepIndex: 0,
            }
          );
          navigation.navigate("CheckStep", {
            reviewId: review.id,
            sectionId: 0,
            stepIndex: 0,
          });
        }
      } catch (error) {
        console.error("Error loading review data:", error);
      }
    },
    [navigation]
  );

  const handleStatusChange = useCallback(
    async (reviewId: number, newStatus: ReviewStatus) => {
      try {
        await checksStore.updateReviewStatus(reviewId, newStatus);
      } catch (error) {
        console.error("Error changing review status:", error);
      }
    },
    [checksStore]
  );

  const renderFilterButton = (filter: { key: ReviewStatus; label: string }) => {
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

  const renderCheckItem = useCallback(
    ({ item }: { item: Review }) => (
      <CheckItem
        review={item}
        canInteract={checksStore.canUserInteractWithReview(item)}
        onPress={handleCheckPress}
        onStatusChange={handleStatusChange}
      />
    ),
    [checksStore, handleCheckPress, handleStatusChange]
  );

  const keyExtractor = useCallback((item: Review) => item.id.toString(), []);

  const renderFooter = useCallback(() => {
    if (!checksStore.loadingMore) return null;
    return (
      <View style={styles.footerContainer}>
        <ActivityIndicator size="small" color={Colors.light.primary} />
      </View>
    );
  }, [checksStore.loadingMore]);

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

        <View style={styles.filterSection}>
          <Text variant="subtitle" style={styles.filterTitle}>
            Фильтр по статусу
          </Text>
          <View style={styles.filterButtons}>
            {statusFilters.map(renderFilterButton)}
          </View>
        </View>

        <SyncStatus
          onForceSync={() => checksStore.forceRefresh()}
          onClearCache={() => ChecksService.clearCache()}
        />

        <FlatList
          data={checksStore.reviews}
          extraData={checksStore.reviews}
          renderItem={renderCheckItem}
          keyExtractor={keyExtractor}
          showsVerticalScrollIndicator={false}
          onEndReached={() => checksStore.loadMore()}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          refreshing={checksStore.refreshing}
          onRefresh={() => checksStore.pullToRefresh()}
          initialNumToRender={12}
          maxToRenderPerBatch={12}
          windowSize={7}
          removeClippedSubviews
        />
      </View>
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
  footerContainer: {
    paddingVertical: Spacing.md,
  },
});

export default ChecksListScreen;
