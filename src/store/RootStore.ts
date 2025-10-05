import AuthStore from "./AuthStore";
import CheckCompletionStore from "./CheckCompletionStore";
import CheckSectionsStore from "./CheckSectionsStore";
import CheckStepStore from "./CheckStepStore";
import ChecksStore from "./ChecksStore";

export class RootStore {
  authStore: AuthStore;
  checksStore: ChecksStore;
  checkSectionsStore: CheckSectionsStore;
  checkStepStore: CheckStepStore;
  checkCompletionStore: CheckCompletionStore;

  constructor() {
    this.authStore = new AuthStore();
    this.checksStore = new ChecksStore();
    this.checkSectionsStore = new CheckSectionsStore();
    this.checkStepStore = new CheckStepStore();
    this.checkCompletionStore = new CheckCompletionStore();
  }
}

export const rootStore = new RootStore();
