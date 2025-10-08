import { makeObservable, runInAction } from "mobx";
import { ReviewTemplateField, StepData } from "../@types/graphql/CheckTypes";
import ChecksService from "../services/ChecksService";
import BaseStore from "./BaseStore";

class CheckStepStore extends BaseStore {
  reviewId: number | null = null;
  sectionId: number | null = null;
  stepIndex: number = 0;
  stepData: StepData | null = null;
  formData: Record<string, any> = {};
  errors: Record<string, string> = {};
  totalSteps: number = 0;

  constructor() {
    super();
    makeObservable(this, {
      reviewId: true,
      sectionId: true,
      stepIndex: true,
      stepData: true,
      formData: true,
      errors: true,
      totalSteps: true,
      setStepData: true,
      setFormData: true,
      setFieldValue: true,
      clearFieldError: true,
      validateForm: true,
      loadStepData: true,
      retry: true,
      initialize: true,
    });
  }

  setStepData(reviewId: number, sectionId: number, stepIndex: number) {
    this.reviewId = reviewId;
    this.sectionId = sectionId;
    this.stepIndex = stepIndex;
  }

  setFormData(data: Record<string, any>) {
    this.formData = data;
  }

  setFieldValue(fieldId: string, value: any) {
    this.formData[fieldId] = value;

    if (this.errors[fieldId]) {
      this.errors[fieldId] = "";
    }
  }

  clearFieldError(fieldId: string) {
    if (this.errors[fieldId]) {
      this.errors[fieldId] = "";
    }
  }

  validateForm(): boolean {
    if (!this.stepData) return false;

    const newErrors: Record<string, string> = {};

    this.stepData.fields.forEach((field: ReviewTemplateField) => {
      if (
        field.isRequired &&
        (!this.formData[field.id] || this.formData[field.id] === "")
      ) {
        newErrors[field.id] = "Это поле обязательно для заполнения";
      }
    });

    this.errors = newErrors;
    return Object.keys(newErrors).length === 0;
  }

  async loadStepData() {
    if (!this.reviewId || !this.sectionId) {
      this.writeError("Данные шага не указаны");
      return;
    }

    try {
      this.startLoading();
      const review = await ChecksService.getReviewById(this.reviewId);
      if (!review) {
        this.writeError("Данные проверки не найдены");
        return;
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
          if (this.sectionId === 0) {
            this.writeError("Не выбран раздел");
            return;
          }

          const parentStep = templateSteps.find(
            (step) => step.id === this.sectionId,
          );
          if (!parentStep) {
            this.writeError("Раздел не найден");
            return;
          }

          steps = templateSteps.filter(
            (step) => step.parentReviewTemplateStepId === this.sectionId,
          );
          currentStep = steps[this.stepIndex] ?? null;
          totalSteps = steps.length;
        } else {
          steps = templateSteps;
          currentStep = steps[this.stepIndex] ?? null;
          totalSteps = steps.length;
        }
      } else if (review.steps && review.steps.length > 0) {
        steps = review.steps;
        currentStep = steps[this.stepIndex] ?? null;
        totalSteps = steps.length;
      } else {
        this.writeError("Шаги не найдены");
        return;
      }

      if (!currentStep) {
        this.writeError("Шаг не найден");
        return;
      }

      runInAction(() => {
        this.stepData = currentStep as StepData;
        this.totalSteps = totalSteps;
        this.formData = {};
        this.errors = {};
      });
    } catch (err: any) {
      this.writeError(err.message || "Ошибка загрузки данных шага");
    } finally {
      this.endLoading();
    }
  }

  retry() {
    this.loadStepData();
  }

  initialize() {
    this.loadStepData();
  }
}

export default CheckStepStore;
