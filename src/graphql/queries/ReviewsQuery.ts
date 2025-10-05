import { gql } from "@apollo/client";

export const GET_REVIEWS = gql`
  query GetReviews($filter: ReviewFilterInput) {
    reviews(filter: $filter) {
      id
      uuid
      template_id
      status
      user_id
      object_id
      parent_review_id
      created_at
      updated_at
      template {
        id
        title
        type
        branch_uuid
      }
      object {
        id
        object_type_id
        properties
        object_type {
          id
          title
          title_template
        }
      }
      steps {
        id
        review_id
        review_template_step_id
        data
        created_at
        updated_at
        template_step {
          id
          title
          description
          branch_uuid
          comment
          parent_review_template_step_id
          template_id
          created_at
          updated_at
        }
      }
    }
  }
`;

export const GET_REVIEW_BY_ID = gql`
  query GetReviewById($id: ID!) {
    review(id: $id) {
      id
      uuid
      template_id
      status
      user_id
      object_id
      parent_review_id
      created_at
      updated_at
      template {
        id
        title
        type
        branch_uuid
        steps {
          id
          title
          description
          branch_uuid
          comment
          parent_review_template_step_id
          template_id
          created_at
          updated_at
          fields {
            id
            title
            branch_uuid
            template_id
            type
            parameters
            is_required
            created_at
            updated_at
          }
        }
      }
      object {
        id
        object_type_id
        properties
        object_type {
          id
          title
          title_template
        }
      }
      steps {
        id
        review_id
        review_template_step_id
        data
        created_at
        updated_at
        template_step {
          id
          title
          description
          branch_uuid
          comment
          parent_review_template_step_id
          template_id
          created_at
          updated_at
          fields {
            id
            title
            branch_uuid
            template_id
            type
            parameters
            is_required
            created_at
            updated_at
          }
        }
      }
    }
  }
`;

export const GET_REVIEW_SECTIONS = gql`
  query GetReviewSections($reviewId: ID!) {
    reviewSections(reviewId: $reviewId) {
      id
      title
      description
      completed_steps
      total_steps
      steps {
        id
        title
        description
        branch_uuid
        comment
        parent_review_template_step_id
        template_id
        created_at
        updated_at
        fields {
          id
          title
          branch_uuid
          template_id
          type
          parameters
          is_required
          created_at
          updated_at
        }
      }
    }
  }
`;

export const UPDATE_REVIEW_STEP = gql`
  mutation UpdateReviewStep($stepId: ID!, $data: JSON!) {
    updateReviewStep(stepId: $stepId, data: $data) {
      id
      review_id
      review_template_step_id
      data
      created_at
      updated_at
    }
  }
`;

export const COMPLETE_REVIEW = gql`
  mutation CompleteReview($reviewId: ID!) {
    completeReview(reviewId: $reviewId) {
      id
      uuid
      status
      updated_at
    }
  }
`;
