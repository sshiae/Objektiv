import { useNavigation, useRoute } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import React, { useEffect } from "react";
import {
  FlatList,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { ReviewSection } from "../@types/graphql/CheckTypes";
import { Button, Card, SafeAreaWrapper, Text } from "../components/UI";
import Colors from "../constants/Colors";
import { BorderRadius, Spacing } from "../constants/UI";
import { useStore } from "../store";

const CheckSectionsScreen = observer(() => {
  const { checkSectionsStore } = useStore();
  const route = useRoute();
  const navigation = useNavigation();
  const { reviewId, reviewTitle } = route.params as {
    reviewId: number;
    reviewTitle: string;
  };

  useEffect(() => {
    checkSectionsStore.setReviewData(reviewId, reviewTitle);
    checkSectionsStore.initialize();
  }, [checkSectionsStore, reviewId, reviewTitle]);

  const handleSectionPress = (section: ReviewSection) => {
    (navigation as any).navigate("CheckStep", {
      reviewId,
      sectionId: section.id,
      stepIndex: 0,
    });
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  const renderSectionItem = ({ item }: { item: ReviewSection }) => (
    <TouchableOpacity onPress={() => handleSectionPress(item)}>
      <Card style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text variant="h3" style={styles.sectionTitle}>
            {item.title}
          </Text>
          <View style={styles.progressContainer}>
            <Text variant="body" style={styles.progressText}>
              {item.completed_steps}/{item.total_steps}
            </Text>
          </View>
        </View>
        {item.description && (
          <Text variant="body" style={styles.sectionDescription}>
            {item.description}
          </Text>
        )}
      </Card>
    </TouchableOpacity>
  );

  if (checkSectionsStore.loading) {
    return (
      <SafeAreaWrapper>
        <View style={styles.container}>
          <StatusBar
            barStyle="dark-content"
            backgroundColor={Colors.light.white}
          />
          <View style={styles.header}>
            <TouchableOpacity
              onPress={handleBackPress}
              style={styles.backButton}
            >
              <Text variant="body" style={styles.backButtonText}>
                ← Назад
              </Text>
            </TouchableOpacity>
            <Text variant="h1" style={styles.headerTitle}>
              {checkSectionsStore.reviewTitle}
            </Text>
          </View>
          <View style={styles.center}>
            <Text variant="body">Загрузка...</Text>
          </View>
        </View>
      </SafeAreaWrapper>
    );
  }

  if (checkSectionsStore.networkError) {
    return (
      <SafeAreaWrapper>
        <View style={styles.container}>
          <StatusBar
            barStyle="dark-content"
            backgroundColor={Colors.light.white}
          />
          <View style={styles.header}>
            <TouchableOpacity
              onPress={handleBackPress}
              style={styles.backButton}
            >
              <Text variant="body" style={styles.backButtonText}>
                ← Назад
              </Text>
            </TouchableOpacity>
            <Text variant="h1" style={styles.headerTitle}>
              {checkSectionsStore.reviewTitle}
            </Text>
          </View>
          <View style={styles.center}>
            <Text variant="body" style={styles.errorText}>
              {checkSectionsStore.networkError}
            </Text>
            <Button
              title="Повторить"
              onPress={checkSectionsStore.retry}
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
          <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
            <Text variant="body" style={styles.backButtonText}>
              ← Назад
            </Text>
          </TouchableOpacity>
          <Text variant="h1" style={styles.headerTitle}>
            {checkSectionsStore.reviewTitle}
          </Text>
        </View>

        {/* Sections List */}
        <FlatList
          data={checkSectionsStore.sections}
          renderItem={renderSectionItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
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
    marginBottom: Spacing.xl,
  },
  backButtonText: {
    color: Colors.light.primary,
    fontWeight: "500",
  },
  headerTitle: {
    textAlign: "center",
  },
  listContainer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: 100, // Space for bottom navigation
  },
  sectionCard: {
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    flex: 1,
  },
  progressContainer: {
    backgroundColor: Colors.light.muted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  progressText: {
    color: Colors.light.textSecondary,
    fontWeight: "500",
  },
  sectionDescription: {
    color: Colors.light.textSecondary,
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

export default CheckSectionsScreen;
