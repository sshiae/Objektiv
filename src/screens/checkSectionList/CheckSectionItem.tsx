import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { ReviewSection } from "../../@types/graphql/Types";
import { Card, Text } from "../../components/UI";
import Colors from "../../constants/Colors";
import { BorderRadius, Spacing } from "../../constants/UI";

export interface CheckSectionProps {
  item: ReviewSection;
  onPress: (section: ReviewSection) => void;
}

const CheckSectionItem: React.FC<CheckSectionProps> = ({ item, onPress }) => {
  return (
    <TouchableOpacity onPress={() => onPress(item)}>
      <Card style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text variant="h3" style={styles.sectionTitle}>
            {item.title}
          </Text>
          <View style={styles.progressContainer}>
            <Text variant="body" style={styles.progressText}>
              {item.completedSteps}/{item.totalSteps}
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
};

const styles = StyleSheet.create({
  headerTitle: {
    textAlign: "center",
  },
  listContainer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: 100,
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

export default CheckSectionItem;
