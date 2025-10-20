import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../components/UI";
import SyncManager from "../services/network/SyncManager";

interface SyncManagerProviderProps {
  children: React.ReactNode;
}

const SyncManagerProvider: React.FC<SyncManagerProviderProps> = ({
  children,
}) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeSyncManager = async () => {
      try {
        console.log("Initializing SyncManager...");
        await SyncManager.getInstance().initialize();
        setIsInitialized(true);
        console.log("SyncManager initialized successfully");
      } catch (err) {
        console.error("Failed to initialize SyncManager:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
        // Даже если инициализация не удалась, показываем приложение
        setIsInitialized(true);
      }
    };

    initializeSyncManager();

    // Cleanup при размонтировании
    return () => {
      SyncManager.getInstance().destroy();
    };
  }, []);

  if (!isInitialized) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Инициализация...</Text>
        {error && <Text style={styles.errorText}>Ошибка: {error}</Text>}
      </View>
    );
  }

  return <>{children}</>;
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
  loadingText: {
    fontSize: 16,
    color: "#333333",
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: "#ff0000",
    textAlign: "center",
  },
});

export default SyncManagerProvider;
