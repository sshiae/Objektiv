import { MMKV } from "react-native-mmkv";
import { Review, ReviewsConnection } from "../@types/graphql/CheckTypes";

let storage: MMKV | null = null;

const getStorage = (): MMKV => {
  if (!storage) {
    try {
      storage = new MMKV({
        id: "objektiv-storage",
        encryptionKey: "objektiv-encryption-key",
      });
    } catch (error) {
      console.error("Failed to initialize MMKV:", error);
      throw new Error(
        "MMKV is not available. React Native may not be fully loaded.",
      );
    }
  }
  return storage;
};

const STORAGE_KEYS = {
  REVIEWS: "reviews",
  REVIEW_BY_ID: "review_",
  LAST_SYNC_TIME: "last_sync_time",
  OFFLINE_MODE: "offline_mode",
  PENDING_SYNC: "pending_sync",
} as const;

export interface CachedData<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

export interface SyncStatus {
  isOnline: boolean;
  lastSyncTime: number;
  pendingSyncCount: number;
}

class LocalStorageService {
  static setItem<T>(key: string, value: T, ttl?: number): void {
    const cachedData: CachedData<T> = {
      data: value,
      timestamp: Date.now(),
      expiresAt: ttl ? Date.now() + ttl : Date.now() + 24 * 60 * 60 * 1000,
    };

    try {
      getStorage().set(key, JSON.stringify(cachedData));
    } catch (error) {
      console.error("LocalStorageService.setItem error:", error);
    }
  }

  static getItem<T>(key: string): T | null {
    try {
      const cachedDataString = getStorage().getString(key);
      if (!cachedDataString) return null;

      const cachedData: CachedData<T> = JSON.parse(cachedDataString);

      if (Date.now() > cachedData.expiresAt) {
        getStorage().delete(key);
        return null;
      }

      return cachedData.data;
    } catch (error) {
      console.error("LocalStorageService.getItem error:", error);
      return null;
    }
  }

  static removeItem(key: string): void {
    try {
      getStorage().delete(key);
    } catch (error) {
      console.error("LocalStorageService.removeItem error:", error);
    }
  }

  static clear(): void {
    try {
      getStorage().clearAll();
    } catch (error) {
      console.error("LocalStorageService.clear error:", error);
    }
  }

  static setReviews(reviews: ReviewsConnection, filter?: string): void {
    const key = filter
      ? `${STORAGE_KEYS.REVIEWS}_${filter}`
      : STORAGE_KEYS.REVIEWS;
    this.setItem(key, reviews, 7 * 24 * 60 * 60 * 1000);
    this.setLastSyncTime();
  }

  static getReviews(filter?: string): ReviewsConnection | null {
    const key = filter
      ? `${STORAGE_KEYS.REVIEWS}_${filter}`
      : STORAGE_KEYS.REVIEWS;
    return this.getItem<ReviewsConnection>(key);
  }

  static setReviewById(reviewId: number, review: Review): void {
    const key = `${STORAGE_KEYS.REVIEW_BY_ID}${reviewId}`;
    this.setItem(key, review, 7 * 24 * 60 * 60 * 1000);
    this.setLastSyncTime();
  }

  static getReviewById(reviewId: number): Review | null {
    const key = `${STORAGE_KEYS.REVIEW_BY_ID}${reviewId}`;
    return this.getItem<Review>(key);
  }

  static setLastSyncTime(): void {
    this.setItem(STORAGE_KEYS.LAST_SYNC_TIME, Date.now());
  }

  static getLastSyncTime(): number {
    return this.getItem<number>(STORAGE_KEYS.LAST_SYNC_TIME) || 0;
  }

  static setOfflineMode(isOffline: boolean): void {
    this.setItem(STORAGE_KEYS.OFFLINE_MODE, isOffline);
  }

  static isOfflineMode(): boolean {
    return this.getItem<boolean>(STORAGE_KEYS.OFFLINE_MODE) || false;
  }

  static addPendingSync(action: string, data: any): void {
    try {
      const pendingSyncs = this.getItem<any[]>(STORAGE_KEYS.PENDING_SYNC) || [];
      pendingSyncs.push({
        id: Date.now().toString(),
        action,
        data,
        timestamp: Date.now(),
      });
      this.setItem(STORAGE_KEYS.PENDING_SYNC, pendingSyncs);
    } catch (error) {
      console.error("LocalStorageService.addPendingSync error:", error);
    }
  }

  static getPendingSyncs(): any[] {
    return this.getItem<any[]>(STORAGE_KEYS.PENDING_SYNC) || [];
  }

  static clearPendingSyncs(): void {
    this.removeItem(STORAGE_KEYS.PENDING_SYNC);
  }

  static removePendingSync(syncId: string): void {
    try {
      const pendingSyncs = this.getItem<any[]>(STORAGE_KEYS.PENDING_SYNC) || [];
      const filteredSyncs = pendingSyncs.filter((sync) => sync.id !== syncId);
      this.setItem(STORAGE_KEYS.PENDING_SYNC, filteredSyncs);
    } catch (error) {
      console.error("LocalStorageService.removePendingSync error:", error);
    }
  }

  static clearStatusChanges(reviewId: number): void {
    const statusChangesKey = `status_changes_${reviewId}`;
    this.removeItem(statusChangesKey);
  }

  static getStorageInfo(): { size: number; keys: string[] } {
    try {
      const keys = getStorage().getAllKeys();
      let totalSize = 0;

      keys.forEach((key) => {
        const value = getStorage().getString(key);
        if (value) {
          totalSize += value.length;
        }
      });

      return {
        size: totalSize,
        keys,
      };
    } catch (error) {
      console.error("LocalStorageService.getStorageInfo error:", error);
      return { size: 0, keys: [] };
    }
  }

  static cleanupExpiredData(): void {
    try {
      const keys = getStorage().getAllKeys();
      const now = Date.now();

      keys.forEach((key) => {
        const value = getStorage().getString(key);
        if (value) {
          try {
            const cachedData: CachedData<any> = JSON.parse(value);
            if (now > cachedData.expiresAt) {
              getStorage().delete(key);
            }
          } catch (error) {
            getStorage().delete(key);
          }
        }
      });
    } catch (error) {
      console.error("LocalStorageService.cleanupExpiredData error:", error);
    }
  }

  static isAvailable(): boolean {
    try {
      const testKey = "test_availability";
      const testValue = "test";
      getStorage().set(testKey, testValue);
      const retrieved = getStorage().getString(testKey);
      getStorage().delete(testKey);
      return retrieved === testValue;
    } catch (error) {
      console.error("LocalStorageService.isAvailable error:", error);
      return false;
    }
  }

  // Generic helper to return cached data or fetch and cache it
  static async getOrFetch<T>(
    key: string,
    fetcher: () => Promise<T | null>,
    ttl?: number,
  ): Promise<T | null> {
    const cached = this.getItem<T>(key);
    if (cached !== null) {
      return cached;
    }

    try {
      const fresh = await fetcher();
      if (fresh !== null && fresh !== undefined) {
        this.setItem<T>(key, fresh, ttl);
      }
      return fresh;
    } catch (error) {
      console.error("LocalStorageService.getOrFetch error:", error);
      return null;
    }
  }
}

export default LocalStorageService;
