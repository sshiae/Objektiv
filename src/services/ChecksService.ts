import {
  Review,
  ReviewFilter,
  ReviewsConnection,
  ReviewStatus,
} from "../@types/graphql/CheckTypes";
import {
  GET_REVIEW_BY_ID,
  GET_REVIEWS,
  GET_REVIEWS_WITH_STATUS,
} from "../graphql/queries/ReviewsQuery";
import GraphQLService from "./GraphQLService";
import LocalStorageService from "./LocalStorageService";
import NetworkService from "./NetworkService";

type SortDirection = "ASC" | "DESC";
type ReviewSort = Record<string, SortDirection>;

export interface PaginationParams {
  first?: number;
  after?: string;
  last?: number;
  before?: string;
}

class ChecksService {
  static async getReviews(
    filter?: ReviewFilter,
    pagination: PaginationParams = { first: 10 },
    order: ReviewSort[] = [{ updatedAt: "DESC" }],
    options: { forceNetwork?: boolean } = {},
  ): Promise<ReviewsConnection> {
    const filterKey = filter?.status || "all";

    const cached = LocalStorageService.getReviews(filterKey);
    if (cached && !options.forceNetwork) {
      return cached;
    }

    try {
      const variables: Record<string, any> = {
        ...pagination,
        order: order,
      };

      let query = GET_REVIEWS;
      if (filter?.status) {
        variables.status = filter.status;
        query = GET_REVIEWS_WITH_STATUS;
      }

      const response = await GraphQLService.query(query, variables, {
        fetchPolicy: "network-only",
      });

      const reviewsData = response.data?.reviews ?? {
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        nodes: [],
        totalCount: 0,
      };

      LocalStorageService.setReviews(reviewsData, filterKey);

      try {
        (reviewsData.nodes || []).forEach((review: Review) => {
          if (review) {
            LocalStorageService.setReviewById(review.id, review);
          }
        });
      } catch (cacheError) {
        console.warn("Failed to cache reviews by id:", cacheError);
      }

      return reviewsData;
    } catch (error) {
      console.warn(
        "Network request failed, returning cached data if any:",
        error,
      );
      const fallback = LocalStorageService.getReviews(filterKey);
      if (fallback) return fallback;
      return {
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        nodes: [],
        totalCount: 0,
      };
    }
  }

  static async getReviewById(
    reviewId: number,
    options: { forceNetwork?: boolean } = {},
  ): Promise<Review | null> {
    const local = LocalStorageService.getReviewById(reviewId);
    if (local && !options.forceNetwork) {
      return local;
    }

    try {
      const response = await GraphQLService.query(
        GET_REVIEW_BY_ID,
        { reviewId },
        { fetchPolicy: "network-only" },
      );

      const reviewData = response.data?.review ?? null;
      if (reviewData) {
        LocalStorageService.setReviewById(reviewId, reviewData);
      }
      return reviewData;
    } catch (error) {
      console.warn(
        "Network request failed, returning cached review if any:",
        error,
      );
      const fallback = LocalStorageService.getReviewById(reviewId);
      return fallback ?? null;
    }
  }

  static async syncData(): Promise<void> {
    const isOnline = NetworkService.isOnline();
    if (!isOnline) {
      console.log("Device is offline, skipping sync");
      return;
    }

    try {
      console.log("Starting data synchronization...");

      const pageSize = 50;
      let hasNextPage = true;
      let afterCursor: string | undefined = undefined;
      const remoteNodes: Review[] = [];

      while (hasNextPage) {
        const response: { data?: { reviews?: ReviewsConnection } } =
          await GraphQLService.query(
            GET_REVIEWS,
            {
              first: pageSize,
              after: afterCursor,
              order: [{ updatedAt: "DESC" }],
            },
            { fetchPolicy: "network-only" },
          );

        const page: ReviewsConnection = response.data?.reviews ?? {
          pageInfo: {
            hasNextPage: false,
            hasPreviousPage: false,
            endCursor: undefined,
          },
          nodes: [],
          totalCount: 0,
        };

        (page.nodes || []).forEach((r: Review) => {
          if (r) remoteNodes.push(r);
        });

        hasNextPage = Boolean(page.pageInfo?.hasNextPage);
        afterCursor = page.pageInfo?.endCursor || undefined;
      }

      const localAll = LocalStorageService.getReviews("all") ||
        LocalStorageService.getReviews() || {
          pageInfo: { hasNextPage: false, hasPreviousPage: false },
          nodes: [],
          totalCount: 0,
        };
      const localNodes = (localAll.nodes || []) as Review[];

      const remoteIndexById = new Map<number, number>();
      for (let i = 0; i < remoteNodes.length; i++) {
        const r = remoteNodes[i];
        if (r && typeof r.id === "number") {
          remoteIndexById.set(r.id, i);
        }
      }

      const resultNodes: Review[] = remoteNodes.slice();
      for (const local of localNodes) {
        if (!local) continue;
        const idx = remoteIndexById.get(local.id as number);
        if (idx === undefined) {
          resultNodes.push(local);
        } else {
          if (
            local.status === ("in_progress" as ReviewStatus) ||
            local.status === ("uploading" as ReviewStatus)
          ) {
            resultNodes[idx] = local;
          }
        }
      }

      const mergedConnection: ReviewsConnection = {
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        nodes: resultNodes,
        totalCount: resultNodes.length,
      };

      LocalStorageService.setReviews(mergedConnection, "all");
      try {
        for (const review of resultNodes) {
          if (review) {
            LocalStorageService.setReviewById(review.id as number, review);
          }
        }
      } catch (cacheError) {
        console.warn("Failed to cache merged reviews by id:", cacheError);
      }

      await this.processPendingSyncs();

      console.log("Data synchronization completed");
    } catch (error) {
      console.error("ChecksService.syncData error:", error);
    }
  }

  static async processPendingSyncs(): Promise<void> {
    const pendingSyncs = LocalStorageService.getPendingSyncs();
    if (pendingSyncs.length === 0) {
      return;
    }

    console.log(`Processing ${pendingSyncs.length} pending syncs...`);

    for (const sync of pendingSyncs) {
      try {
        //TODO: Здесь можно добавить логику для обработки различных типов синхронизации
        console.log(`Processing sync: ${sync.action}`, sync.data);

        LocalStorageService.removePendingSync(sync.id);
      } catch (error) {
        console.error(`Failed to process sync ${sync.id}:`, error);
      }
    }
  }

  static async forceRefresh(): Promise<void> {
    const isOnline = NetworkService.isOnline();
    if (!isOnline) {
      throw new Error("Нет подключения к интернету");
    }

    try {
      LocalStorageService.clear();
      await this.syncData();
    } catch (error) {
      console.error("ChecksService.forceRefresh error:", error);
      throw error;
    }
  }

  static getSyncStatus(): {
    lastSyncTime: number;
    isOfflineMode: boolean;
    pendingSyncCount: number;
  } {
    return {
      lastSyncTime: LocalStorageService.getLastSyncTime(),
      isOfflineMode: LocalStorageService.isOfflineMode(),
      pendingSyncCount: LocalStorageService.getPendingSyncs().length,
    };
  }

  static async clearCache(): Promise<void> {
    try {
      LocalStorageService.clear();
      console.log("Cache cleared successfully");
    } catch (error) {
      console.error("ChecksService.clearCache error:", error);
      throw error;
    }
  }

  static async updateReviewStatus(
    reviewId: number,
    newStatus: ReviewStatus,
  ): Promise<void> {
    try {
      const review = await this.getReviewById(reviewId);
      if (!review) {
        throw new Error("Проверка не найдена");
      }

      const updatedReview = { ...review, status: newStatus };

      LocalStorageService.setReviewById(reviewId, updatedReview);
      LocalStorageService.addPendingSync("updateReviewStatus", {
        reviewId,
        oldStatus: review.status,
        newStatus,
        timestamp: Date.now(),
      });

      console.log(
        `Review ${reviewId} status updated from ${review.status} to ${newStatus}`,
      );
    } catch (error) {
      console.error("ChecksService.updateReviewStatus error:", error);
      throw error;
    }
  }

  static async startReview(reviewId: number): Promise<void> {
    return this.updateReviewStatus(reviewId, "in_progress");
  }

  static async completeReview(reviewId: number): Promise<void> {
    return this.updateReviewStatus(reviewId, "uploading");
  }

  static getReviewStatus(reviewId: number): ReviewStatus | null {
    const review = LocalStorageService.getReviewById(reviewId);
    return review?.status || null;
  }

  static canUserInteractWithReview(reviewId: number): boolean {
    const status = this.getReviewStatus(reviewId);
    return status === "in_progress" || status === "uploading";
  }
}

export default ChecksService;
