import { gql } from "@apollo/client";

export const GET_REVIEWS = gql`
  query GetReviews(
    $first: Int
    $after: String
    $last: Int
    $before: String
    $order: [ReviewSortInput!]
  ) {
    reviews(
      first: $first
      after: $after
      last: $last
      before: $before
      order: $order
    ) {
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
      nodes {
        id
        status
        expectedFieldsCount
        expectedLocationsCount
        expectedFilesCount
        template {
          id
          title
        }
        object {
          objectType {
            title
          }
        }
      }
      totalCount
    }
  }
`;

export const GET_REVIEWS_WITH_STATUS = gql`
  query GetReviewsWithStatus(
    $first: Int
    $after: String
    $last: Int
    $before: String
    $order: [ReviewSortInput!]
    $status: String!
  ) {
    reviews(
      first: $first
      after: $after
      last: $last
      before: $before
      order: $order
      where: { status: { eq: $status } }
    ) {
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
      nodes {
        id
        status
        expectedFieldsCount
        expectedLocationsCount
        expectedFilesCount
        template {
          id
          title
        }
        object {
          objectType {
            title
          }
        }
      }
      totalCount
    }
  }
`;

export const GET_REVIEW_BY_ID = gql`
  query GetReviewById($reviewId: Long!) {
    review(reviewId: $reviewId) {
      id
      status
      templateId
      expectedFieldsCount
      expectedLocationsCount
      expectedFilesCount
      fields {
        id
        reviewId
        reviewTemplateFieldId
        data
        createdAt
        updatedAt
        deletedAt
      }
      template {
        id
        title
        type
        steps {
          id
          title
          description
          parentReviewTemplateStepId
          templateId
          createdAt
          updatedAt
          deletedAt
          fields {
            id
            title
            type
            parameters
            isRequired
            createdAt
            updatedAt
            deletedAt
          }
        }
      }
      object {
        objectType {
          title
        }
      }
    }
  }
`;
