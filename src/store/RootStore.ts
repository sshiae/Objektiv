import AuthStore from "./auth/AuthStore";
import CheckCompletionStore from "./checks/CheckCompletionStore";
import CheckSectionsStore from "./checks/CheckSectionsStore";
import CheckStepStore from "./checks/CheckStepStore";
import ChecksStore from "./checks/ChecksStore";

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
