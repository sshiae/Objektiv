import {
  Review,
  ReviewFilter,
  ReviewResponse,
  ReviewsConnection,
  SingleReviewResponse,
} from "../@types/graphql/CheckTypes";
import { apolloClient } from "../graphql/ApolloClient";
import {
  GET_REVIEW_BY_ID,
  GET_REVIEWS,
  GET_REVIEWS_WITH_STATUS,
} from "../graphql/queries/ReviewsQuery";

type SortDirection = "ASC" | "DESC";
type ReviewSort = Record<string, SortDirection>;

export interface PaginationParams {
  first?: number;
  after?: string;
  last?: number;
  before?: string;
}

class ChecksService {
  static async getReviews(
    filter?: ReviewFilter,
    pagination: PaginationParams = { first: 10 },
    order: ReviewSort[] = [{ updatedAt: "DESC" }],
  ): Promise<ReviewsConnection> {
    try {
      const variables: Record<string, any> = {
        ...pagination,
        order: order,
      };

      let query = GET_REVIEWS;
      if (filter?.status) {
        variables.status = filter.status;
        query = GET_REVIEWS_WITH_STATUS;
      }

      const response = await apolloClient.query<ReviewResponse>({
        query,
        variables,
        fetchPolicy: "network-only",
      });

      return (
        response.data?.reviews ?? {
          pageInfo: {
            hasNextPage: false,
            hasPreviousPage: false,
          },
          nodes: [],
          totalCount: 0,
        }
      );
    } catch (error) {
      console.error("ChecksService.getReviews error:", error);
      throw new Error("Ошибка загрузки проверок");
    }
  }

  static async getReviewById(reviewId: number): Promise<Review | null> {
    try {
      const response = await apolloClient.query<SingleReviewResponse>({
        query: GET_REVIEW_BY_ID,
        variables: {
          reviewId,
        },
        fetchPolicy: "network-only",
      });

      return response.data?.review ?? null;
    } catch (error) {
      console.error("ChecksService.getReviewById error:", error);
      throw new Error("Ошибка загрузки проверки");
    }
  }
}

export default ChecksService;
