import { makeObservable, runInAction } from "mobx";
import { ReviewSection } from "../@types/graphql/CheckTypes";
import { mockReviewSections } from "../data/MockData";
import BaseStore from "./BaseStore";

class CheckSectionsStore extends BaseStore {
  sections: ReviewSection[] = [];
  reviewId: number | null = null;
  reviewTitle: string = "";

  constructor() {
    super();
    makeObservable(this, {
      sections: true,
      reviewId: true,
      reviewTitle: true,
      setReviewData: true,
      loadSections: true,
      retry: true,
      initialize: true,
    });
  }

  setReviewData(reviewId: number, reviewTitle: string) {
    this.reviewId = reviewId;
    this.reviewTitle = reviewTitle;
  }

  async loadSections() {
    if (!this.reviewId) {
      this.writeError("ID проверки не указан");
      return;
    }

    try {
      this.startLoading();

      const mockSections = mockReviewSections;

      runInAction(() => {
        this.sections = mockSections;
      });
    } catch (err: any) {
      this.writeError(err.message || "Ошибка загрузки секций");
    } finally {
      this.endLoading();
    }
  }

  retry() {
    this.loadSections();
  }

  // Initialize data loading
  initialize() {
    this.loadSections();
  }
}

export default CheckSectionsStore;
