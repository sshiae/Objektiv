import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Review, ReviewStatus } from "../../@types/graphql/Types";
import { Card, StatusButton, Text } from "../../components/UI";
import Colors from "../../constants/Colors";
import { BorderRadius, Spacing } from "../../constants/UI";

export interface CheckItemProps {
  review: Review;
  canInteract: boolean;
  onPress: (review: Review) => void;
  onStatusChange: (reviewId: number, newStatus: ReviewStatus) => void;
}

const getStatusColor = (status: ReviewStatus): string => {
  const s = Colors.light.status;
  switch (status) {
    case "requested":
      return s.requested;
    case "in_progress":
      return s.in_progress;
    case "uploading":
      return s.uploading;
    case "uploaded":
      return s.uploaded;
    case "denied":
      return s.denied;
    case "confirmed":
      return s.confirmed;
    case "returned":
      return s.returned;
    default:
      return s.default;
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

const CheckItem: React.FC<CheckItemProps> = ({
  review,
  canInteract,
  onPress,
  onStatusChange,
}) => {
  const statusColor = getStatusColor(review.status);
  const statusLabel = getStatusLabel(review.status);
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

const styles = StyleSheet.create({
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
    backgroundColor: Colors.light.status.denied,
  },
  blockedBadgeText: {
    color: Colors.light.white,
    fontWeight: "500",
  },
});

export default CheckItem;
