import { makeObservable, runInAction } from "mobx";

class BaseStore {
  loading: boolean = false;
  networkError: string = "";

  constructor() {
    makeObservable(this, {
      loading: true,
      networkError: true,
      startLoading: true,
      endLoading: true,
      clearError: true,
      writeError: true,
    });
  }

  startLoading() {
    runInAction(() => {
      this.clearError();
      this.loading = true;
    });
  }

  endLoading() {
    runInAction(() => {
      this.loading = false;
    });
  }

  clearError() {
    runInAction(() => {
      this.networkError = "";
    });
  }

  writeError(error: string | null) {
    runInAction(() => {
      this.networkError = error || "Произошла непредвиденная ошибка";
    });
  }
}

export default BaseStore;
