import { makeObservable, runInAction } from "mobx";
import { Review, ReviewStatus } from "../../@types/graphql/Types";
import ChecksService from "../../services/checks/ChecksService";
import BaseStore from "../BaseStore";

class ChecksStore extends BaseStore {
  reviews: Review[] = [];
  selectedFilter: ReviewStatus | "all" = "all";
  isOfflineMode: boolean = false;
  lastSyncTime: number = 0;
  pendingSyncCount: number = 0;

  constructor() {
    super();
    makeObservable(this, {
      reviews: true,
      selectedFilter: true,
      isOfflineMode: true,
      lastSyncTime: true,
      pendingSyncCount: true,
      setSelectedFilter: true,
      loadReviews: true,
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
        this.reviews = result?.nodes ?? [];
        this.updateSyncStatus();
      });
    } catch (err: any) {
      this.writeError(err.message || "Ошибка загрузки данных");
    } finally {
      this.endLoading();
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
          const index = this.reviews.findIndex(
            (review) => review.id === reviewId
          );
          if (index !== -1) {
            const nextReviews = this.reviews.slice();
            nextReviews[index] = updatedReview;
            this.reviews = nextReviews;
          } else {
            this.reviews = [updatedReview, ...this.reviews];
          }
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
