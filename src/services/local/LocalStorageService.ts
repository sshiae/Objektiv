import { MMKV } from "react-native-mmkv";
import {
  Review,
  ReviewsConnection,
  ReviewSection,
} from "../../@types/graphql/Types";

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
        "MMKV is not available. React Native may not be fully loaded."
      );
    }
  }
  return storage;
};

const STORAGE_KEYS = {
  REVIEWS: "reviews",
  REVIEW_SECTIONS: "review_sections",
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
  static setReviews(reviews: ReviewsConnection): void {
    const key = STORAGE_KEYS.REVIEWS;
    const localReviewsConnection = this.getReviews();

    const mergedReviews: Review[] = [];
    if (reviews && reviews.nodes) {
      for (const incomingReview of reviews.nodes) {
        mergedReviews.push(incomingReview);
      }
    }

    if (localReviewsConnection && localReviewsConnection.nodes) {
      for (const localReview of localReviewsConnection.nodes) {
        if (!mergedReviews.find((r) => r.id === localReview.id)) {
          mergedReviews.push(localReview);
        }
      }
    }

    const mergedConnection: ReviewsConnection = {
      ...reviews,
      nodes: mergedReviews,
    };

    this.setItem(key, mergedConnection, 7 * 24 * 60 * 60 * 1000);
    this.setLastSyncTime();
  }

  static getReviews(): ReviewsConnection | null {
    const key = STORAGE_KEYS.REVIEWS;
    return this.getItem<ReviewsConnection>(key);
  }

  static setReviewById(reviewId: number, review: Review): void {
    console.log(
      `[LocalStorageService.setReviewById] Called with reviewId: ${reviewId}, review:`,
      review
    );
    const reviewsConnection = this.getReviews();
    if (reviewsConnection && reviewsConnection.nodes) {
      console.log(
        "[LocalStorageService.setReviewById] ReviewsConnection exists. Reviews count:",
        reviewsConnection.nodes.length
      );
      const updatedNodes = reviewsConnection.nodes.map((r) =>
        r.id === reviewId ? review : r
      );
      const exists = reviewsConnection.nodes.some((r) => r.id === reviewId);
      if (!exists) {
        console.log(
          `[LocalStorageService.setReviewById] Review with id ${reviewId} not found in local cache, adding it.`
        );
        updatedNodes.push(review);
      } else {
        console.log(
          `[LocalStorageService.setReviewById] Review with id ${reviewId} found in local cache, updating it.`
        );
      }
      this.setReviews({
        ...reviewsConnection,
        nodes: updatedNodes,
      });
      console.log(
        `[LocalStorageService.setReviewById] setReviews called. Total nodes: ${updatedNodes.length}`
      );
    } else {
      console.log(
        "[LocalStorageService.setReviewById] No reviewsConnection found. Creating new with this review."
      );
      this.setReviews({
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        nodes: [review],
        totalCount: 1,
      });
    }
    this.setLastSyncTime();
    console.log(
      `[LocalStorageService.setReviewById] setLastSyncTime called for reviewId ${reviewId}`
    );
  }

  static getReviewById(reviewId: number): Review | null {
    const allReviewsConnection = this.getReviews();
    if (allReviewsConnection && allReviewsConnection.nodes) {
      return (
        allReviewsConnection.nodes.find((review) => review.id === reviewId) ||
        null
      );
    }
    return null;
  }

  static setReviewSections(
    reviewId: number,
    data: { hasSections: boolean; sections: ReviewSection[] }
  ): void {
    const key = `${STORAGE_KEYS.REVIEW_SECTIONS}_${reviewId}`;
    this.setItem(key, data, 7 * 24 * 60 * 60 * 1000);
  }

  static getReviewSections(
    reviewId: number
  ): { hasSections: boolean; sections: ReviewSection[] } | null {
    const key = `${STORAGE_KEYS.REVIEW_SECTIONS}_${reviewId}`;
    return this.getItem<{ hasSections: boolean; sections: ReviewSection[] }>(
      key
    );
  }

  static updateSectionCompletedSteps(
    reviewId: number,
    sectionId: number,
    completedSteps: number
  ): void {
    const current = this.getReviewSections(reviewId);
    if (!current) return;
    const nextSections = (current.sections || []).map((s) =>
      s.id === sectionId ? { ...s, completedSteps } : s
    );
    this.setReviewSections(reviewId, {
      hasSections: current.hasSections,
      sections: nextSections,
    });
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

  static removePendingSyncByFilter(
    predicate: (sync: { id: string; action: string; data: any }) => boolean
  ): void {
    try {
      const pendingSyncs = this.getItem<any[]>(STORAGE_KEYS.PENDING_SYNC) || [];
      const filteredSyncs = pendingSyncs.filter(
        (sync) => !predicate(sync as any)
      );
      this.setItem(STORAGE_KEYS.PENDING_SYNC, filteredSyncs);
    } catch (error) {
      console.error(
        "LocalStorageService.removePendingSyncByFilter error:",
        error
      );
    }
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
          } catch (_error) {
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

  static async getOrFetch<T>(
    key: string,
    fetcher: () => Promise<T | null>,
    ttl?: number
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

  static getFormDataByReview(
    reviewId: number
  ): { sectionId: number; stepIndex: number; formData: Record<string, any> }[] {
    try {
      const storage = getStorage();
      const prefix = `form_${reviewId}_`;
      const keys = storage.getAllKeys().filter((key) => key.startsWith(prefix));

      const result: {
        sectionId: number;
        stepIndex: number;
        formData: Record<string, any>;
      }[] = [];

      keys.forEach((key) => {
        const parts = key.split("_");
        if (parts.length !== 4) return;
        const sectionId = Number(parts[2]);
        const stepIndex = Number(parts[3]);
        if (Number.isNaN(sectionId) || Number.isNaN(stepIndex)) {
          return;
        }

        const formData = this.getItem<Record<string, any>>(key) ?? undefined;
        if (!formData) return;

        result.push({
          sectionId,
          stepIndex,
          formData,
        });
      });

      return result;
    } catch (error) {
      console.error("LocalStorageService.getFormDataByReview error:", error);
      return [];
    }
  }
}

export default LocalStorageService;
