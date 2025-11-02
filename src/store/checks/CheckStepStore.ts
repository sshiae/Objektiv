import { makeObservable, runInAction } from "mobx";
import { ReviewTemplateField, StepData } from "../../@types/graphql/Types";
import CheckStepService from "../../services/checks/CheckStepService";
import LocalStorageService from "../../services/local/LocalStorageService";
import { areDefined } from "../../utils/ValidationUtils";
import BaseStore from "../BaseStore";

class CheckStepStore extends BaseStore {
  reviewId: number | null = null;
  sectionId: number | null = null;
  stepIndex: number = 0;
  stepData: StepData | null = null;
  formData: Record<string, any> = {};
  errors: Record<string, string> = {};
  totalSteps: number = 0;
  isOfflineMode: boolean = false;
  loadedKey: string | null = null;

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
      loadedKey: true,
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
      saveStepData: true,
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
    const prev = this.formData[fieldId];
    this.formData[fieldId] = value;
    console.log("[CheckStepStore.setFieldValue]", {
      fieldId,
      prev,
      next: this.formData[fieldId],
    });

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
      const key = field.id.toString();
      if (
        field.isRequired &&
        (!this.formData[key] || this.formData[key] === "")
      ) {
        newErrors[key] = "Это поле обязательно для заполнения";
      }
    });

    this.errors = newErrors;
    return Object.keys(newErrors).length === 0;
  }

  async loadStepData() {
    if (!areDefined(this.reviewId, this.sectionId)) {
      this.writeError(`Данные шага не указаны`);
      return;
    }

    const key = `${this.reviewId}_${this.sectionId}_${this.stepIndex}`;

    try {
      this.startLoading();

      const result = await CheckStepService.loadStepData({
        reviewId: this.reviewId as number,
        sectionId: this.sectionId as number,
        stepIndex: this.stepIndex,
      });

      if (result.error) {
        this.writeError(result.error);
        return;
      }

      runInAction(() => {
        this.stepData = result.stepData;
        this.totalSteps = result.totalSteps;
        this.errors = {};
        this.loadFormDataLocally();
        this.isOfflineMode = LocalStorageService.isOfflineMode();
        this.loadedKey = key;
        console.log("[CheckStepStore.loadStepData] loaded", {
          key,
          totalSteps: this.totalSteps,
          fields: this.stepData?.fields?.map((f: any) => f.id),
          formDataKeys: Object.keys(this.formData || {}),
        });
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
    if (!areDefined(this.reviewId, this.sectionId)) return;

    await CheckStepService.saveFormData({
      reviewId: this.reviewId as number,
      sectionId: this.sectionId as number,
      stepIndex: this.stepIndex,
      formData: this.formData,
    });
  }

  async loadFormDataLocally() {
    if (!areDefined(this.reviewId, this.sectionId)) return;

    const savedFormData = await CheckStepService.loadFormData({
      reviewId: this.reviewId as number,
      sectionId: this.sectionId as number,
      stepIndex: this.stepIndex,
    });

    if (savedFormData) {
      runInAction(() => {
        const beforeKeys = Object.keys(this.formData || {});
        this.formData = { ...this.formData, ...savedFormData };
        console.log("[CheckStepStore.loadFormDataLocally] merged", {
          savedKeys: Object.keys(savedFormData || {}),
          beforeKeys,
          afterKeys: Object.keys(this.formData || {}),
        });
      });
    } else {
      console.log("[CheckStepStore.loadFormDataLocally] no saved data", {
        reviewId: this.reviewId,
        sectionId: this.sectionId,
        stepIndex: this.stepIndex,
      });
    }
  }

  async clearLocalFormData() {
    if (!areDefined(this.reviewId, this.sectionId)) return;

    await CheckStepService.clearFormData({
      reviewId: this.reviewId as number,
      sectionId: this.sectionId as number,
      stepIndex: this.stepIndex,
    });
  }

  async saveStepData() {
    if (!areDefined(this.reviewId, this.sectionId)) return;
    await CheckStepService.saveFormData({
      reviewId: this.reviewId as number,
      sectionId: this.sectionId as number,
      stepIndex: this.stepIndex,
      formData: this.formData,
    });
  }
}

export default CheckStepStore;
