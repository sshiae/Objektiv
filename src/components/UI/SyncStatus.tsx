import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import Colors from "../../constants/Colors";
import SyncManager from "../../services/network/SyncManager";
import { Text } from "../UI";

interface SyncStatusProps {
  onForceSync?: () => void;
  onClearCache?: () => void;
}

const SyncStatus: React.FC<SyncStatusProps> = ({
  onForceSync,
  onClearCache,
}) => {
  const [syncStatus, setSyncStatus] = React.useState({
    isOnline: false,
    lastSyncTime: 0,
    isOfflineMode: false,
    pendingSyncCount: 0,
    autoSyncEnabled: false,
  });

  React.useEffect(() => {
    const syncManager = SyncManager.getInstance();
    const initialStatus = syncManager.getSyncStatus();
    setSyncStatus(initialStatus);

    const interval = setInterval(() => {
      const currentStatus = syncManager.getSyncStatus();
      setSyncStatus(currentStatus);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const formatLastSyncTime = (timestamp: number): string => {
    if (timestamp === 0) return "Никогда";

    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days > 0) return `${days}д назад`;
    if (hours > 0) return `${hours}ч назад`;
    if (minutes > 0) return `${minutes}м назад`;
    return "Только что";
  };

  const getStatusColor = (): string => {
    if (syncStatus.isOfflineMode) return Colors.light.error;
    if (syncStatus.pendingSyncCount > 0) return "#f59e0b"; // warning color
    if (syncStatus.isOnline) return "#10b981"; // success color
    return Colors.light.textSecondary;
  };

  const getStatusText = (): string => {
    if (syncStatus.isOfflineMode) return "Офлайн режим";
    if (syncStatus.pendingSyncCount > 0)
      return `Ожидает синхронизации: ${syncStatus.pendingSyncCount}`;
    if (syncStatus.isOnline) return "Синхронизировано";
    return "Неизвестно";
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusRow}>
        <View
          style={[
            styles.statusIndicator,
            { backgroundColor: getStatusColor() },
          ]}
        />
        <Text style={styles.statusText}>{getStatusText()}</Text>
        <Text style={styles.syncTimeText}>
          Обновлено: {formatLastSyncTime(syncStatus.lastSyncTime)}
        </Text>
      </View>

      <View style={styles.actionsRow}>
        {onForceSync && syncStatus.isOnline && (
          <TouchableOpacity style={styles.actionButton} onPress={onForceSync}>
            <Text style={styles.actionButtonText}>Обновить</Text>
          </TouchableOpacity>
        )}

        {onClearCache && (
          <TouchableOpacity style={styles.actionButton} onPress={onClearCache}>
            <Text style={styles.actionButtonText}>Очистить кеш</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.muted,
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    color: Colors.light.textPrimary,
  },
  syncTimeText: {
    fontSize: 12,
    color: Colors.light.textSecondary,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  actionButtonText: {
    color: Colors.light.white,
    fontSize: 12,
    fontWeight: "500",
  },
});

export default SyncStatus;
