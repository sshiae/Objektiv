import { makeObservable, runInAction } from "mobx";
import { Review, ReviewStatus } from "../@types/graphql/CheckTypes";
import MockChecksService from "../services/mock/MockChecksService";
import BaseStore from "./BaseStore";

class ChecksStore extends BaseStore {
  reviews: Review[] = [];
  selectedFilter: ReviewStatus | "all" = "all";

  constructor() {
    super();
    makeObservable(this, {
      reviews: true,
      selectedFilter: true,
      setSelectedFilter: true,
      loadReviews: true,
      retry: true,
      initialize: true,
    });
  }

  setSelectedFilter(filter: ReviewStatus | "all") {
    this.selectedFilter = filter;
    this.loadReviews();
  }

  async loadReviews() {
    try {
      this.startLoading();

      const filter =
        this.selectedFilter === "all" ? {} : { status: this.selectedFilter };
      const reviews = await MockChecksService.getReviews(filter);

      runInAction(() => {
        this.reviews = reviews;
      });
    } catch (err: any) {
      this.writeError(err.message || "Ошибка загрузки данных");
    } finally {
      this.endLoading();
    }
  }

  retry() {
    this.loadReviews();
  }

  // Initialize data loading
  initialize() {
    this.loadReviews();
  }
}

export default ChecksStore;
