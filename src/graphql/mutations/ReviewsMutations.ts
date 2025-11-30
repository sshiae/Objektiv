import { gql } from "@apollo/client";

export const REVIEW_TO_PROGRESS = gql`
  mutation ReviewToProgress($input: ReviewToProgressInput!) {
    reviewToProgress(input: $input) {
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
        id
        objectType {
          title
        }
      }
      updatedAt
    }
  }
`;

export const REVIEW_TO_UPLOADING = gql`
  mutation ReviewToUploading($input: ReviewToUploadingInput!) {
    reviewToUploading(input: $input) {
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
        id
        objectType {
          title
        }
      }
      updatedAt
    }
  }
`;

export const ADD_REVIEW_LOCATIONS = gql`
  mutation AddReviewLocations($input: AddReviewLocationsInput!) {
    addReviewLocations(input: $input) {
      id
      reviewId
      latitude
      longitude
      accuracy
      madeIn
      createdAt
      updatedAt
    }
  }
`;

export const SINK_REVIEW_FIELDS = gql`
  mutation SinkReviewFields($input: SinkReviewFieldsInput!) {
    sinkReviewFields(input: $input) {
      fields {
        uuid
        reviewTemplateFieldId
        data
        files {
          uuid
          fileName
          uploadUrl
          expiresAt
        }
      }
    }
  }
`;
