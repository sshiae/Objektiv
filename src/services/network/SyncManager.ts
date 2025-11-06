import { AppState, AppStateStatus } from "react-native";
import ChecksService from "../checks/ChecksService";
import LocalStorageService from "../local/LocalStorageService";
import StorageService from "../local/StorageService";
import NetworkService, { NetworkState } from "./NetworkService";

export interface SyncManagerConfig {
  autoSyncInterval: number;
  enableAutoSync: boolean;
  syncOnAppForeground: boolean;
  syncOnNetworkChange: boolean;
}

class SyncManager {
  private static instance: SyncManager;
  private config: SyncManagerConfig;
  private syncInterval: ReturnType<typeof setInterval> | null = null;
  private appStateSubscription: any = null;
  private networkSubscription: any = null;
  private isInitialized = false;

  private constructor(config: Partial<SyncManagerConfig> = {}) {
    this.config = {
      autoSyncInterval: 5 * 60 * 1000,
      enableAutoSync: true,
      syncOnAppForeground: true,
      syncOnNetworkChange: true,
      ...config,
    };
  }

  static getInstance(config?: Partial<SyncManagerConfig>): SyncManager {
    if (!SyncManager.instance) {
      SyncManager.instance = new SyncManager(config);
    }
    return SyncManager.instance;
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      NetworkService.init();

      if (this.config.syncOnAppForeground) {
        this.appStateSubscription = AppState.addEventListener(
          "change",
          this.handleAppStateChange
        );
      }

      if (this.config.syncOnNetworkChange) {
        this.networkSubscription = NetworkService.addListener(
          this.handleNetworkChange
        );
      }

      if (this.config.enableAutoSync) {
        this.startAutoSync();
      }

      await this.performSync();

      this.isInitialized = true;
      console.log("SyncManager initialized successfully");
    } catch (error) {
      console.error("SyncManager initialization error:", error);
      throw error;
    }
  }

  private handleAppStateChange = (nextAppState: AppStateStatus): void => {
    if (nextAppState === "active") {
      console.log("App became active, performing sync...");
      this.performSync();
    }
  };

  private handleNetworkChange = (networkState: NetworkState): void => {
    console.log("Network state changed:", networkState);

    if (networkState.isConnected && networkState.isInternetReachable) {
      console.log("Network is available, performing sync...");
      this.performSync();
    } else {
      console.log("Network is unavailable, switching to offline mode");
      LocalStorageService.setOfflineMode(true);
    }
  };

  private startAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }

    this.syncInterval = setInterval(() => {
      this.performSync();
    }, this.config.autoSyncInterval);

    console.log(
      `Auto sync started with interval: ${this.config.autoSyncInterval}ms`
    );
  }

  private stopAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
      console.log("Auto sync stopped");
    }
  }

  async performSync(): Promise<void> {
    try {
      const isOnline = NetworkService.isOnline();

      if (!isOnline) {
        console.log("Device is offline, skipping sync");
        LocalStorageService.setOfflineMode(true);
        return;
      }

      LocalStorageService.setOfflineMode(false);

      const accessToken = await StorageService.getAccessToken();
      if (!accessToken) {
        console.log("No access token, skipping sync");
        return;
      }

      const refreshToken = await StorageService.getRefreshToken();
      if (!refreshToken) {
        console.log("No refresh token, skipping sync");
        return;
      }

      await ChecksService.syncData();

      console.log("Sync completed successfully");
    } catch (error) {
      console.error("Sync failed:", error);
      LocalStorageService.setOfflineMode(true);
    }
  }

  getSyncStatus(): {
    isOnline: boolean;
    lastSyncTime: number;
    isOfflineMode: boolean;
    pendingSyncCount: number;
    autoSyncEnabled: boolean;
  } {
    const networkState = NetworkService.getCurrentState();

    return {
      isOnline:
        networkState.isConnected &&
        (networkState.isInternetReachable === true ||
          networkState.isInternetReachable === null),
      lastSyncTime: LocalStorageService.getLastSyncTime(),
      isOfflineMode: LocalStorageService.isOfflineMode(),
      pendingSyncCount: LocalStorageService.getPendingSyncs().length,
      autoSyncEnabled: this.config.enableAutoSync,
    };
  }

  updateConfig(newConfig: Partial<SyncManagerConfig>): void {
    this.config = { ...this.config, ...newConfig };

    if (this.config.enableAutoSync) {
      this.startAutoSync();
    } else {
      this.stopAutoSync();
    }

    console.log("SyncManager config updated:", this.config);
  }

  async destroy(): Promise<void> {
    try {
      this.stopAutoSync();

      if (this.appStateSubscription) {
        this.appStateSubscription.remove();
        this.appStateSubscription = null;
      }

      if (this.networkSubscription) {
        this.networkSubscription();
        this.networkSubscription = null;
      }

      this.isInitialized = false;
      console.log("SyncManager destroyed");
    } catch (error) {
      console.error("SyncManager destroy error:", error);
    }
  }

  clearCache() {
    try {
      LocalStorageService.clear();
      console.log("Cache cleared successfully");
    } catch (error) {
      console.error("Clear cache failed:", error);
      throw error;
    }
  }

  getCacheInfo(): { size: number; keys: string[] } {
    return LocalStorageService.getStorageInfo();
  }

  cleanupExpiredData(): void {
    LocalStorageService.cleanupExpiredData();
    console.log("Expired data cleaned up");
  }
}

export default SyncManager;
