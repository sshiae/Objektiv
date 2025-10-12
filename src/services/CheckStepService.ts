import { StepData } from "../@types/graphql/CheckTypes";
import ChecksService from "./ChecksService";
import LocalStorageService from "./LocalStorageService";

export interface CheckStepServiceProps {
  reviewId: number;
  sectionId: number;
  stepIndex: number;
}

export interface LoadStepDataResult {
  stepData: StepData | null;
  totalSteps: number;
  error?: string;
}

class CheckStepService {
  static async saveFormData(
    props: CheckStepServiceProps & { formData: Record<string, any> },
  ) {
    const formKey = `form_${props.reviewId}_${props.sectionId}_${props.stepIndex}`;
    LocalStorageService.setItem(
      formKey,
      props.formData,
      7 * 24 * 60 * 60 * 1000,
    );

    LocalStorageService.addPendingSync("saveFormData", {
      reviewId: props.reviewId,
      sectionId: props.sectionId,
      stepIndex: props.stepIndex,
      formData: props.formData,
    });
  }

  static async loadFormData(props: CheckStepServiceProps) {
    const formKey = `form_${props.reviewId}_${props.sectionId}_${props.stepIndex}`;
    return LocalStorageService.getItem<Record<string, any>>(formKey);
  }

  static async clearFormData(props: CheckStepServiceProps) {
    const formKey = `form_${props.reviewId}_${props.sectionId}_${props.stepIndex}`;
    LocalStorageService.removeItem(formKey);
  }

  static async loadStepData(
    props: CheckStepServiceProps,
  ): Promise<LoadStepDataResult> {
    if (!props.reviewId || !props.sectionId) {
      return {
        stepData: null,
        totalSteps: 0,
        error: "Данные шага не указаны",
      };
    }

    try {
      const review = await ChecksService.getReviewById(props.reviewId);
      if (!review) {
        return {
          stepData: null,
          totalSteps: 0,
          error: "Данные проверки не найдены",
        };
      }

      let steps;
      let currentStep;
      let totalSteps = 0;

      if (review.template?.steps && review.template.steps.length > 0) {
        const templateSteps = review.template.steps;
        const hasParentSteps = templateSteps.some(
          (step) => step.parentReviewTemplateStepId,
        );

        if (hasParentSteps) {
          if (props.sectionId === 0) {
            return {
              stepData: null,
              totalSteps: 0,
              error: "Не выбран раздел",
            };
          }

          const parentStep = templateSteps.find(
            (step) => step.id === props.sectionId,
          );
          if (!parentStep) {
            return {
              stepData: null,
              totalSteps: 0,
              error: "Раздел не найден",
            };
          }

          steps = templateSteps.filter(
            (step) => step.parentReviewTemplateStepId === props.sectionId,
          );
          currentStep = steps[props.stepIndex] ?? null;
          totalSteps = steps.length;
        } else {
          steps = templateSteps;
          currentStep = steps[props.stepIndex] ?? null;
          totalSteps = steps.length;
        }
      } else if (review.steps && review.steps.length > 0) {
        steps = review.steps;
        currentStep = steps[props.stepIndex] ?? null;
        totalSteps = steps.length;
      } else {
        return {
          stepData: null,
          totalSteps: 0,
          error: "Шаги не найдены",
        };
      }

      if (!currentStep) {
        return {
          stepData: null,
          totalSteps: 0,
          error: "Шаг не найден",
        };
      }

      return {
        stepData: currentStep as StepData,
        totalSteps: totalSteps,
      };
    } catch (err: any) {
      return {
        stepData: null,
        totalSteps: 0,
        error: err.message || "Ошибка загрузки данных шага",
      };
    }
  }
}

export default CheckStepService;
