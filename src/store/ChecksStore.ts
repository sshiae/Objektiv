import { makeObservable, runInAction } from "mobx";
import { Review, ReviewStatus } from "../@types/graphql/CheckTypes";
import ChecksService from "../services/ChecksService";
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
        this.selectedFilter === "all"
          ? undefined
          : { status: this.selectedFilter };
      const result = await ChecksService.getReviews(filter);

      runInAction(() => {
        this.reviews = result?.nodes ?? [];
      });
    } catch (err: any) {
      this.writeError(err.message || "Ошибка загрузки данных");
    } finally {
      this.endLoading();
    }
  }

  retry = () => {
    this.loadReviews();
  };

  initialize() {
    this.loadReviews();
  }
}

export default ChecksStore;
