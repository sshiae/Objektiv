import { makeObservable, runInAction } from "mobx";
import { ReviewSection } from "../@types/graphql/CheckTypes";
import ChecksService from "../services/ChecksService";
import LocalStorageService from "../services/LocalStorageService";
import BaseStore from "./BaseStore";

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

      const review = await ChecksService.getReviewById(this.reviewId);
      if (!review) {
        this.writeError("Данные проверки не найдены");
        return;
      }

      let sections: ReviewSection[] = [];
      let hasSections = false;

      if (review.template?.steps && review.template.steps.length > 0) {
        const steps = review.template.steps;
        const hasParentSteps = steps.some(
          (step) => step.parentReviewTemplateStepId,
        );

        if (hasParentSteps) {
          const parentSteps = steps.filter(
            (step) => !step.parentReviewTemplateStepId,
          );
          sections = parentSteps.map((parentStep) => {
            const childSteps = steps.filter(
              (step) => step.parentReviewTemplateStepId === parentStep.id,
            );
            return {
              id: parentStep.id,
              title: parentStep.title,
              description: parentStep.description,
              completedSteps: 0,
              totalSteps: childSteps.length,
              steps: childSteps,
            };
          });
          hasSections = true;
        } else {
          sections = [];
          hasSections = false;
        }
      } else if (review.steps && review.steps.length > 0) {
        sections = [];
        hasSections = false;
      } else {
        this.writeError("Данные проверки не найдены");
        return;
      }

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
}

export default CheckSectionsStore;
