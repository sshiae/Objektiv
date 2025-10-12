import { makeObservable, runInAction } from "mobx";
import { ReviewTemplateField, StepData } from "../@types/graphql/CheckTypes";
import CheckStepService from "../services/CheckStepService";
import LocalStorageService from "../services/LocalStorageService";
import BaseStore from "./BaseStore";

class CheckStepStore extends BaseStore {
  reviewId: number | null = null;
  sectionId: number | null = null;
  stepIndex: number = 0;
  stepData: StepData | null = null;
  formData: Record<string, any> = {};
  errors: Record<string, string> = {};
  totalSteps: number = 0;
  isOfflineMode: boolean = false;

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
      isOfflineMode: true,
      setStepData: true,
      setFormData: true,
      setFieldValue: true,
      clearFieldError: true,
      validateForm: true,
      loadStepData: true,
      retry: true,
      initialize: true,
      saveFormDataLocally: true,
      loadFormDataLocally: true,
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

    this.saveFormDataLocally();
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

      const result = await CheckStepService.loadStepData({
        reviewId: this.reviewId,
        sectionId: this.sectionId,
        stepIndex: this.stepIndex,
      });

      if (result.error) {
        this.writeError(result.error);
        return;
      }

      runInAction(() => {
        this.stepData = result.stepData;
        this.totalSteps = result.totalSteps;
        this.formData = {};
        this.errors = {};
        this.loadFormDataLocally();
        this.isOfflineMode = LocalStorageService.isOfflineMode();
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

  async saveFormDataLocally() {
    if (!this.reviewId || !this.sectionId) return;

    await CheckStepService.saveFormData({
      reviewId: this.reviewId,
      sectionId: this.sectionId,
      stepIndex: this.stepIndex,
      formData: this.formData,
    });
  }

  async loadFormDataLocally() {
    if (!this.reviewId || !this.sectionId) return;

    const savedFormData = await CheckStepService.loadFormData({
      reviewId: this.reviewId,
      sectionId: this.sectionId,
      stepIndex: this.stepIndex,
    });

    if (savedFormData) {
      runInAction(() => {
        this.formData = { ...this.formData, ...savedFormData };
      });
    }
  }

  async clearLocalFormData() {
    if (!this.reviewId || !this.sectionId) return;

    await CheckStepService.clearFormData({
      reviewId: this.reviewId,
      sectionId: this.sectionId,
      stepIndex: this.stepIndex,
    });
  }
}

export default CheckStepStore;
