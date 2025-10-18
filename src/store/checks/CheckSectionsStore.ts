import { makeObservable, runInAction } from "mobx";
import { ReviewSection } from "../../@types/graphql/Types";
import ReviewSectionsService from "../../services/checks/CheckSectionsService";
import LocalStorageService from "../../services/local/LocalStorageService";
import { isDefined } from "../../utils/ValidationUtils";
import BaseStore from "../BaseStore";

class CheckSectionsStore extends BaseStore {
  sections: ReviewSection[] = [];
  reviewId: number | null = null;
  reviewTitle: string = "";
  hasSections: boolean = false;
  isOfflineMode: boolean = false;

  constructor() {
    super();
    makeObservable(this, {
      sections: true,
      reviewId: true,
      reviewTitle: true,
      hasSections: true,
      isOfflineMode: true,
      setReviewData: true,
      loadSections: true,
      retry: true,
      initialize: true,
      refreshFromCache: true,
      updateCompletedSteps: true,
    });
  }

  setReviewData(reviewId: number, reviewTitle: string) {
    this.reviewId = reviewId;
    this.reviewTitle = reviewTitle;
  }

  async loadSections() {
    if (!isDefined(this.reviewId)) {
      this.writeError("ID проверки не указан");
      return;
    }

    try {
      this.startLoading();

      const { hasSections, sections } =
        await ReviewSectionsService.ensureSectionsCached(
          this.reviewId as number
        );

      runInAction(() => {
        this.sections = sections;
        this.hasSections = hasSections;
        this.isOfflineMode = LocalStorageService.isOfflineMode();
      });
    } catch (err: any) {
      this.writeError(err.message || "Ошибка загрузки секций");
    } finally {
      this.endLoading();
    }
  }

  retry = () => {
    this.loadSections();
  };

  initialize() {
    this.loadSections();
  }

  refreshFromCache() {
    if (!isDefined(this.reviewId)) return;
    const cached = ReviewSectionsService.getCachedSections(
      this.reviewId as number
    );
    if (!cached) return;
    runInAction(() => {
      this.sections = cached.sections;
      this.hasSections = cached.hasSections;
    });
  }

  updateCompletedSteps(sectionId: number, completedSteps: number) {
    if (!isDefined(this.reviewId)) return;
    ReviewSectionsService.updateCompletedSteps(
      this.reviewId as number,
      sectionId,
      completedSteps
    );
    this.refreshFromCache();
  }
}

export default CheckSectionsStore;
