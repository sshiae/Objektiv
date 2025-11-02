import { makeObservable, runInAction } from "mobx";
import { Review, ReviewStatus } from "../../@types/graphql/Types";
import ChecksService from "../../services/checks/ChecksService";
import BaseStore from "../BaseStore";

class ChecksStore extends BaseStore {
  reviews: Review[] = [];
  allReviews: Review[] = [];
  selectedFilter: ReviewStatus | "all" = "all";
  isOfflineMode: boolean = false;
  lastSyncTime: number = 0;
  pendingSyncCount: number = 0;
  pageSize: number = 20;
  hasMore: boolean = false;
  loadingMore: boolean = false;
  refreshing: boolean = false;
  currentEndIndex: number = 0;

  constructor() {
    super();
    makeObservable(this, {
      reviews: true,
      allReviews: true,
      selectedFilter: true,
      isOfflineMode: true,
      lastSyncTime: true,
      pendingSyncCount: true,
      pageSize: true,
      hasMore: true,
      loadingMore: true,
      refreshing: true,
      currentEndIndex: true,
      setSelectedFilter: true,
      loadReviews: true,
      loadMore: true,
      pullToRefresh: true,
      resetPagination: true,
      retry: true,
      initialize: true,
      updateSyncStatus: true,
      forceRefresh: true,
      startReview: true,
      completeReview: true,
      updateReviewStatus: true,
      refreshReview: true,
    });
  }

  setSelectedFilter(filter: ReviewStatus | "all") {
    this.selectedFilter = filter;
    this.loadReviews();
  }

  async loadReviews() {
    try {
      this.startLoading();

      const filter =
        this.selectedFilter === "all"
          ? undefined
          : { status: this.selectedFilter };

      const result = await ChecksService.getReviews(filter);

      runInAction(() => {
        this.allReviews = result?.nodes ?? [];
        this.resetPagination();
        this.updateSyncStatus();
      });
    } catch (err: any) {
      this.writeError(err.message || "Ошибка загрузки данных");
    } finally {
      this.endLoading();
    }
  }

  resetPagination() {
    const initial = this.allReviews.slice(0, this.pageSize);
    this.reviews = initial;
    this.currentEndIndex = initial.length;
    this.hasMore = this.allReviews.length > this.currentEndIndex;
  }

  async loadMore() {
    if (this.loading || this.loadingMore || !this.hasMore) return;
    this.loadingMore = true;
    try {
      // In-memory pagination from cached list
      const nextEnd = Math.min(
        this.currentEndIndex + this.pageSize,
        this.allReviews.length
      );
      const nextSlice = this.allReviews.slice(this.currentEndIndex, nextEnd);
      runInAction(() => {
        this.reviews = this.reviews.concat(nextSlice);
        this.currentEndIndex = nextEnd;
        this.hasMore = this.allReviews.length > this.currentEndIndex;
      });
    } finally {
      runInAction(() => {
        this.loadingMore = false;
      });
    }
  }

  async pullToRefresh() {
    try {
      this.refreshing = true;
      // Keep offline-first: sync remote changes into local cache without clearing
      await ChecksService.syncData();
      await this.loadReviews();
    } catch (err: any) {
      this.writeError(err.message || "Ошибка обновления данных");
    } finally {
      runInAction(() => {
        this.refreshing = false;
      });
    }
  }

  retry = () => {
    this.loadReviews();
  };

  updateSyncStatus() {
    const syncStatus = ChecksService.getSyncStatus();
    runInAction(() => {
      this.isOfflineMode = syncStatus.isOfflineMode;
      this.lastSyncTime = syncStatus.lastSyncTime;
      this.pendingSyncCount = syncStatus.pendingSyncCount;
    });
  }

  async forceRefresh() {
    try {
      this.startLoading();
      await ChecksService.forceRefresh();
      await this.loadReviews();
    } catch (err: any) {
      this.writeError(err.message || "Ошибка принудительного обновления");
    } finally {
      this.endLoading();
    }
  }

  initialize() {
    this.loadReviews();
  }

  async startReview(reviewId: number): Promise<void> {
    try {
      await ChecksService.startReview(reviewId);
      await this.refreshReview(reviewId);
      this.updateSyncStatus();
    } catch (err: any) {
      this.writeError(err.message || "Ошибка при переводе проверки в работу");
    }
  }

  async completeReview(reviewId: number): Promise<void> {
    try {
      await ChecksService.completeReview(reviewId);
      await this.refreshReview(reviewId);
      this.updateSyncStatus();
    } catch (err: any) {
      this.writeError(err.message || "Ошибка при завершении проверки");
    }
  }

  async updateReviewStatus(
    reviewId: number,
    newStatus: ReviewStatus
  ): Promise<void> {
    try {
      await ChecksService.updateReviewStatus(reviewId, newStatus);
      await this.refreshReview(reviewId);
      this.updateSyncStatus();
    } catch (err: any) {
      this.writeError(err.message || "Ошибка при обновлении статуса проверки");
    }
  }

  async refreshReview(reviewId: number): Promise<void> {
    try {
      const updatedReview = await ChecksService.getReviewById(reviewId);
      if (updatedReview) {
        runInAction(() => {
          // Update in the full list
          const allIdx = this.allReviews.findIndex((r) => r.id === reviewId);
          if (allIdx !== -1) {
            const nextAll = this.allReviews.slice();
            nextAll[allIdx] = updatedReview;
            this.allReviews = nextAll;
          } else {
            this.allReviews = [updatedReview, ...this.allReviews];
          }

          // Update in visible list if present
          const visIdx = this.reviews.findIndex((r) => r.id === reviewId);
          if (visIdx !== -1) {
            const nextVis = this.reviews.slice();
            nextVis[visIdx] = updatedReview;
            this.reviews = nextVis;
          }

          // Recompute hasMore in case counts changed
          this.hasMore = this.allReviews.length > this.currentEndIndex;
        });
      }
    } catch (err: any) {
      console.error("Error updating review:", err);
    }
  }

  canUserInteractWithReview(review: Review): boolean {
    return review.status === "in_progress" || review.status === "uploading";
  }
}

export default ChecksStore;
