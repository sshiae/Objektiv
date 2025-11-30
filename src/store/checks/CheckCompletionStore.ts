import { makeObservable, runInAction } from "mobx";
import ChecksService from "../../services/checks/ChecksService";
import { isDefined } from "../../utils/ValidationUtils";
import BaseStore from "../BaseStore";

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
    this.isCompleted = false;
    this.clearError();
  }

  async completeReview(): Promise<boolean> {
    if (!isDefined(this.reviewId)) {
      this.writeError("ID проверки не указан");
      return false;
    }

    try {
      this.startLoading();

      await ChecksService.completeReview(this.reviewId as number);

      runInAction(() => {
        this.isCompleted = true;
      });
      return true;
    } catch (err: any) {
      this.writeError(err.message || "Ошибка завершения проверки");
      return false;
    } finally {
      this.endLoading();
    }
  }

  retry() {
    this.completeReview();
  }

  initialize() {
    this.clearError();
    runInAction(() => {
      this.isCompleted = false;
    });
  }
}

export default CheckCompletionStore;
