import { makeObservable, runInAction } from "mobx";
import BaseStore from "./BaseStore";

class CheckCompletionStore extends BaseStore {
  reviewId: number | null = null;
  isCompleted: boolean = false;

  constructor() {
    super();
    makeObservable(this, {
      reviewId: true,
      isCompleted: true,
      setReviewId: true,
      completeReview: true,
      retry: true,
      initialize: true,
    });
  }

  setReviewId(reviewId: number) {
    this.reviewId = reviewId;
  }

  async completeReview() {
    if (!this.reviewId) {
      this.writeError("ID проверки не указан");
      return;
    }

    try {
      this.startLoading();

      // Simulate API call to complete review
      await new Promise((resolve) => setTimeout(resolve, 1500));

      runInAction(() => {
        this.isCompleted = true;
      });
    } catch (err: any) {
      this.writeError(err.message || "Ошибка завершения проверки");
    } finally {
      this.endLoading();
    }
  }

  retry() {
    this.completeReview();
  }

  // Initialize data loading
  initialize() {
    if (this.reviewId && !this.isCompleted) {
      this.completeReview();
    }
  }
}

export default CheckCompletionStore;
