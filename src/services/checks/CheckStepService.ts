import { StepData } from "../../@types/graphql/Types";
import LocalStorageService from "../local/LocalStorageService";
import ReviewSectionsService from "./CheckSectionsService";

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
    props: CheckStepServiceProps & { formData: Record<string, any> }
  ) {
    const formKey = `form_${props.reviewId}_${props.sectionId}_${props.stepIndex}`;
    LocalStorageService.setItem(
      formKey,
      props.formData,
      7 * 24 * 60 * 60 * 1000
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
    props: CheckStepServiceProps
  ): Promise<LoadStepDataResult> {
    console.log(
      `[loadStepData] Loading step data for reviewId: ${props.reviewId}, sectionId: ${props.sectionId}, stepIndex: ${props.stepIndex}`
    );
    if (props.reviewId == null || props.sectionId == null) {
      return {
        stepData: null,
        totalSteps: 0,
        error: "Данные шага не указаны",
      };
    }

    try {
      const cached = await ReviewSectionsService.ensureSectionsCached(
        props.reviewId
      );

      const { hasSections, sections } = cached;
      let totalSteps = 0;
      let currentStep: any = null;

      if (hasSections) {
        if (props.sectionId === 0) {
          return {
            stepData: null,
            totalSteps: 0,
            error: "Не выбран раздел",
          };
        }
        const section = sections.find((s) => s.id === props.sectionId);
        if (!section) {
          return {
            stepData: null,
            totalSteps: 0,
            error: "Раздел не найден",
          };
        }
        totalSteps = section.steps.length;
        currentStep = section.steps[props.stepIndex] ?? null;
      } else {
        const synthetic = sections.find((s) => s.id === 0) || sections[0];
        if (!synthetic) {
          return {
            stepData: null,
            totalSteps: 0,
            error: "Синтетический раздел не найден",
          };
        }
        const stepsArr = synthetic.steps || [];
        totalSteps = stepsArr.length;
        currentStep = stepsArr[props.stepIndex] ?? null;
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
        totalSteps,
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
