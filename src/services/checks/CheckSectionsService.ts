import {
  Review,
  ReviewSection,
  ReviewTemplateStep,
} from "../../@types/graphql/Types";
import { DEBUG_CONFIG } from "../../config/Debug";
import LocalStorageService from "../local/LocalStorageService";
import ChecksService from "./ChecksService";
import { MockChecks } from "./mocks/MockChecks";

class ReviewSectionsService {
  static buildSectionsFromReview(review: Review): {
    hasSections: boolean;
    sections: ReviewSection[];
  } {
    if (review.template?.steps && review.template.steps.length > 0) {
      const steps = review.template.steps;
      const parentSteps = steps.filter(
        (step: ReviewTemplateStep) => !step.parentReviewTemplateStepId
      );
      const childSteps = steps.filter(
        (step: ReviewTemplateStep) => step.parentReviewTemplateStepId
      );

      if (parentSteps.length > 0 && childSteps.length > 0) {
        const sections: ReviewSection[] = parentSteps.map(
          (parentStep: ReviewTemplateStep) => {
            const children = steps.filter(
              (step: ReviewTemplateStep) =>
                step.parentReviewTemplateStepId === parentStep.id
            );
            return {
              id: parentStep.id,
              title: parentStep.title,
              description: parentStep.description,
              completedSteps: 0,
              totalSteps: children.length,
              steps: children,
            };
          }
        );
        return { hasSections: true, sections };
      }
      const totalSteps = steps.length;
      const synthetic: ReviewSection = {
        id: 0,
        title: "",
        description: "",
        completedSteps: 0,
        totalSteps,
        steps,
      };
      return { hasSections: false, sections: [synthetic] };
    }

    const fieldsCount = Array.isArray(review.fields) ? review.fields.length : 0;
    const synthetic: ReviewSection = {
      id: 0,
      title: "",
      description: "",
      completedSteps: 0,
      totalSteps: fieldsCount,
      steps: [],
    };
    return { hasSections: false, sections: [synthetic] };
  }

  static async ensureSectionsCached(reviewId: number): Promise<{
    hasSections: boolean;
    sections: ReviewSection[];
  }> {
    console.log(
      `[ensureSectionsCached] Checking cache for reviewId: ${reviewId}`
    );
    const cached = LocalStorageService.getReviewSections(reviewId);
    if (cached) {
      console.log(
        `[ensureSectionsCached] Cache hit for reviewId: ${reviewId}`,
        JSON.stringify(cached, null, 2)
      );
      return cached;
    }

    const review = DEBUG_CONFIG.USE_MOCK_CHECKS
      ? await MockChecks.fetchReviewByIdMock(reviewId)
      : await ChecksService.getReviewById(reviewId);
    if (!review) return { hasSections: false, sections: [] };

    console.log(
      `[ensureSectionsCached] Building sections for reviewId: ${reviewId}`,
      JSON.stringify(review, null, 2)
    );
    const built = this.buildSectionsFromReview(review);
    LocalStorageService.setReviewSections(reviewId, built);
    return built;
  }

  static getCachedSections(reviewId: number): {
    hasSections: boolean;
    sections: ReviewSection[];
  } | null {
    return LocalStorageService.getReviewSections(reviewId);
  }

  static updateCompletedSteps(
    reviewId: number,
    sectionId: number,
    completedSteps: number
  ): void {
    LocalStorageService.updateSectionCompletedSteps(
      reviewId,
      sectionId,
      completedSteps
    );
  }
}

export default ReviewSectionsService;
