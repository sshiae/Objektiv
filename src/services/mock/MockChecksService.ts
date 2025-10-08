import { Review, ReviewStatus } from "@/src/@types/graphql/CheckTypes";
import { mockReviews } from "@/src/data/MockData";

class MockChecksService {
  static async getReviews(filter?: {
    status?: ReviewStatus;
  }): Promise<Review[]> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Apply filter if provided
    if (filter?.status) {
      return mockReviews.filter((review) => review.status === filter.status);
    }

    return mockReviews;
  }
}

export default MockChecksService;
