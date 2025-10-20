import {
  Review,
  ReviewFilter,
  ReviewsConnection,
  ReviewStatus,
} from "../../@types/graphql/Types";
import { DEBUG_CONFIG } from "../../config/Debug";
import {
  GET_REVIEW_BY_ID,
  GET_REVIEWS,
  GET_REVIEWS_WITH_STATUS,
} from "../../graphql/queries/ReviewsQuery";
import GraphQLService from "../graphql/GraphQLService";
import LocalStorageService from "../local/LocalStorageService";
import NetworkService from "../network/NetworkService";
import { MockChecks } from "./mocks/MockChecks";

type SortDirection = "ASC" | "DESC";
type ReviewSort = Record<string, SortDirection>;

export interface PaginationParams {
  first?: number;
  after?: string;
  last?: number;
  before?: string;
}

class ChecksService {
  static async fetchReviews(
    filter?: ReviewFilter,
    pagination: PaginationParams = { first: 10 },
    order: ReviewSort[] = [{ updatedAt: "DESC" }]
  ): Promise<ReviewsConnection> {
    const variables: Record<string, any> = {
      ...pagination,
      order: order,
    };

    let query = GET_REVIEWS;
    if (filter?.status) {
      variables.status = filter.status;
      query = GET_REVIEWS_WITH_STATUS;
    }

    if (DEBUG_CONFIG.USE_MOCK_CHECKS) {
      return MockChecks.fetchReviewsMock(filter, pagination, order);
    }

    const response = await GraphQLService.query(query, variables, {
      fetchPolicy: "network-only",
    });

    const reviewsData = response.data?.reviews ?? {
      pageInfo: { hasNextPage: false, hasPreviousPage: false },
      nodes: [],
      totalCount: 0,
    };

    return reviewsData;
  }

  static saveReviews(reviews: ReviewsConnection): void {
    LocalStorageService.setReviews(reviews);
  }

  static getCachedReviews(
    filterStatus?: ReviewStatus
  ): ReviewsConnection | null {
    const cached = LocalStorageService.getReviews();
    if (!cached) return null;
    return this.filterReviews(cached, filterStatus);
  }

  static async getReviews(
    filter?: ReviewFilter,
    pagination: PaginationParams = { first: 10 },
    order: ReviewSort[] = [{ updatedAt: "DESC" }],
    options: { forceNetwork?: boolean; autoSave?: boolean } = {}
  ): Promise<ReviewsConnection> {
    const cached = LocalStorageService.getReviews();
    if (cached && !options.forceNetwork) {
      return this.filterReviews(cached, filter?.status);
    }

    try {
      const reviewsData = await this.fetchReviews(filter, pagination, order);

      if (options.autoSave !== false) {
        const reviewsForSave: Review[] = [];
        for (const lightReview of reviewsData.nodes) {
          const full = await this.fetchReviewById(lightReview.id);
          if (full) reviewsForSave.push(full);
        }

        LocalStorageService.setReviews({
          ...reviewsData,
          nodes: reviewsForSave,
        });
      }

      return reviewsData;
    } catch (error) {
      console.warn(
        "Network request failed, returning cached data if any:",
        error
      );
      const fallback = LocalStorageService.getReviews();
      if (fallback) {
        return this.filterReviews(fallback, filter?.status);
      }
      return {
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        nodes: [],
        totalCount: 0,
      };
    }
  }

  private static filterReviews(
    reviews: ReviewsConnection,
    filterStatus?: ReviewStatus
  ): ReviewsConnection {
    return {
      ...reviews,
      nodes: reviews.nodes.filter((review) =>
        filterStatus ? review.status === filterStatus : true
      ),
    };
  }

  static async getReviewById(
    reviewId: number,
    options: { forceNetwork?: boolean; autoSave?: boolean } = {}
  ): Promise<Review | null> {
    console.log("getReviewById called:", { reviewId, options });
    const local = LocalStorageService.getReviewById(reviewId);
    if (local && !options.forceNetwork) {
      console.log(
        "Returning local cached review since forceNetwork is not set.",
        local
      );
      return local;
    }

    try {
      if (DEBUG_CONFIG.USE_MOCK_CHECKS) {
        const mock = await MockChecks.fetchReviewByIdMock(reviewId);
        if (mock && options.autoSave !== false) {
          LocalStorageService.setReviewById(reviewId, mock);
        }
        return mock;
      }
      const reviewData = await this.fetchReviewById(reviewId);
      if (reviewData && options.autoSave !== false) {
        LocalStorageService.setReviewById(reviewId, reviewData);
        console.log("Review saved to local storage.", reviewData);
      }
      return reviewData;
    } catch (error) {
      console.warn(
        "Network request failed, returning cached review if any:",
        error
      );
      const fallback = LocalStorageService.getReviewById(reviewId);
      console.log("Fallback to local storage review:", fallback);
      return fallback ?? null;
    }
  }

  static async fetchReviewById(reviewId: number): Promise<Review | null> {
    console.log(
      "Fetching review from network (GraphQL) with reviewId:",
      reviewId
    );
    if (DEBUG_CONFIG.USE_MOCK_CHECKS) {
      return MockChecks.fetchReviewByIdMock(reviewId);
    }
    const response = await GraphQLService.query(
      GET_REVIEW_BY_ID,
      { reviewId },
      { fetchPolicy: "network-only" }
    );
    const reviewData = response.data?.review ?? null;
    console.log("Extracted reviewData from response:", reviewData);
    return reviewData;
  }

  static saveReviewById(reviewId: number, review: Review): void {
    LocalStorageService.setReviewById(reviewId, review);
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
        const page = await this.fetchReviews(
          undefined,
          { first: pageSize, after: afterCursor },
          [{ updatedAt: "DESC" }]
        );

        console.log(
          `Fetched page of reviews: nodes=${page.nodes.length}, hasNextPage=${page.pageInfo.hasNextPage}, endCursor=${page.pageInfo.endCursor}`
        );

        for (const lightReview of page.nodes || []) {
          const full = await this.fetchReviewById(lightReview.id);
          if (full) remoteNodes.push(full);
        }

        hasNextPage = Boolean(page.pageInfo?.hasNextPage);
        afterCursor = page.pageInfo?.endCursor || undefined;
      }

      const localReviews = LocalStorageService.getReviews() || {
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        nodes: [],
        totalCount: 0,
      };
      const localNodes = localReviews.nodes || [];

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
        } else if (this.isReviewInProgress(local)) {
          resultNodes[idx] = local;
        }
      }

      console.log(
        `Merging complete. Result nodes: ${resultNodes.length}, original local: ${localNodes.length}`
      );

      const mergedConnection: ReviewsConnection = {
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        nodes: resultNodes,
        totalCount: resultNodes.length,
      };

      LocalStorageService.setReviews(mergedConnection);

      await this.processPendingSyncs();

      console.log("Data synchronization completed");
    } catch (error) {
      console.error("ChecksService.syncData error:", error);
    }
  }

  private static isReviewInProgress(review: Review): boolean {
    return review.status === "in_progress" || review.status === "uploading";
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
    newStatus: ReviewStatus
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
        `Review ${reviewId} status updated from ${review.status} to ${newStatus}`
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
}

export default ChecksService;
