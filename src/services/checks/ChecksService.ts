import crypto from "react-native-quick-crypto";
import {
  Review,
  ReviewFilter,
  ReviewsConnection,
  ReviewStatus,
} from "../../@types/graphql/Types";
import { DEBUG_CONFIG } from "../../config/Debug";
import {
  ADD_REVIEW_LOCATIONS,
  REVIEW_TO_PROGRESS,
  REVIEW_TO_UPLOADING,
  SINK_REVIEW_FIELDS,
} from "../../graphql/mutations/ReviewsMutations";
import {
  GET_REVIEW_BY_ID,
  GET_REVIEWS,
  GET_REVIEWS_WITH_STATUS,
} from "../../graphql/queries/ReviewsQuery";
import GraphQLService from "../graphql/GraphQLService";
import LocalStorageService from "../local/LocalStorageService";
import FileUploadService, { FileUploadTask } from "../media/FileUploadService";
import MediaManager, { EncryptedMediaItem } from "../media/MediaManager";
import NetworkService from "../network/NetworkService";
import ReviewSectionsService from "./CheckSectionsService";
import { MockChecks } from "./mocks/MockChecks";

type SortDirection = "ASC" | "DESC";
type ReviewSort = Record<string, SortDirection>;

interface SinkReviewFieldFileInput {
  uuid: string;
  fileName: string;
}

interface SinkReviewFieldItemInputPayload {
  uuid: string;
  reviewTemplateFieldId: number;
  data: string;
  files: SinkReviewFieldFileInput[];
}

interface PendingFileDescriptor {
  uuid: string;
  fileName: string;
  path: string;
  mimeType: string;
  size: number;
}

interface PendingReviewSyncPayload {
  reviewId: number;
  sinkInput: {
    reviewId: number;
    items: SinkReviewFieldItemInputPayload[];
  };
  files: PendingFileDescriptor[];
}

interface PendingReviewCompletionPayload {
  reviewId: number;
  locations: {
    latitude: number;
    longitude: number;
    accuracy: number;
    madeIn: number;
  }[];
  summary: {
    fieldsCount: number;
    locationsCount: number;
    filesCount: number;
  };
}

interface PendingSyncEntry {
  id: string;
  action: string;
  data: any;
  timestamp?: number;
}

export interface PaginationParams {
  first?: number;
  after?: string;
  last?: number;
  before?: string;
}

class ChecksService {
  static async fetchReviews(
    filter?: ReviewFilter,
    pagination: PaginationParams = { first: 10 },
    order: ReviewSort[] = [{ updatedAt: "DESC" }]
  ): Promise<ReviewsConnection> {
    const variables: Record<string, any> = {
      ...pagination,
      order: order,
    };

    let query = GET_REVIEWS;
    if (filter?.status) {
      variables.status = filter.status;
      query = GET_REVIEWS_WITH_STATUS;
    }

    if (DEBUG_CONFIG.USE_MOCK_CHECKS) {
      return MockChecks.fetchReviewsMock(filter, pagination, order);
    }

    const response = await GraphQLService.query(query, variables, {
      fetchPolicy: "network-only",
    });

    const reviewsData = response.data?.reviews ?? {
      pageInfo: { hasNextPage: false, hasPreviousPage: false },
      nodes: [],
      totalCount: 0,
    };

    return reviewsData;
  }

  static saveReviews(reviews: ReviewsConnection): void {
    LocalStorageService.setReviews(reviews);
  }

  static getCachedReviews(
    filterStatus?: ReviewStatus
  ): ReviewsConnection | null {
    const cached = LocalStorageService.getReviews();
    if (!cached) return null;
    return this.filterReviews(cached, filterStatus);
  }

  static async getReviews(
    filter?: ReviewFilter,
    pagination: PaginationParams = { first: 10 },
    order: ReviewSort[] = [{ updatedAt: "DESC" }],
    options: { forceNetwork?: boolean; autoSave?: boolean } = {}
  ): Promise<ReviewsConnection> {
    const cached = LocalStorageService.getReviews();
    if (cached && !options.forceNetwork) {
      return this.filterReviews(cached, filter?.status);
    }

    try {
      const reviewsData = await this.fetchReviews(filter, pagination, order);

      if (options.autoSave !== false) {
        const reviewsForSave: Review[] = [];
        for (const lightReview of reviewsData.nodes) {
          const full = await this.fetchReviewById(lightReview.id);
          if (full) reviewsForSave.push(full);
        }

        LocalStorageService.setReviews({
          ...reviewsData,
          nodes: reviewsForSave,
        });
      }

      return reviewsData;
    } catch (error) {
      console.warn(
        "Network request failed, returning cached data if any:",
        error
      );
      const fallback = LocalStorageService.getReviews();
      if (fallback) {
        return this.filterReviews(fallback, filter?.status);
      }
      return {
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        nodes: [],
        totalCount: 0,
      };
    }
  }

  private static filterReviews(
    reviews: ReviewsConnection,
    filterStatus?: ReviewStatus
  ): ReviewsConnection {
    return {
      ...reviews,
      nodes: reviews.nodes.filter((review) =>
        filterStatus ? review.status === filterStatus : true
      ),
    };
  }

  static async getReviewById(
    reviewId: number,
    options: { forceNetwork?: boolean; autoSave?: boolean } = {}
  ): Promise<Review | null> {
    console.log("getReviewById called:", { reviewId, options });
    const local = LocalStorageService.getReviewById(reviewId);
    if (local && !options.forceNetwork) {
      console.log(
        "Returning local cached review since forceNetwork is not set.",
        local
      );
      return local;
    }

    try {
      if (DEBUG_CONFIG.USE_MOCK_CHECKS) {
        const mock = await MockChecks.fetchReviewByIdMock(reviewId);
        if (mock && options.autoSave !== false) {
          LocalStorageService.setReviewById(reviewId, mock);
        }
        return mock;
      }
      const reviewData = await this.fetchReviewById(reviewId);
      if (reviewData && options.autoSave !== false) {
        LocalStorageService.setReviewById(reviewId, reviewData);
        console.log("Review saved to local storage.", reviewData);
      }
      return reviewData;
    } catch (error) {
      console.warn(
        "Network request failed, returning cached review if any:",
        error
      );
      const fallback = LocalStorageService.getReviewById(reviewId);
      console.log("Fallback to local storage review:", fallback);
      return fallback ?? null;
    }
  }

  static async fetchReviewById(reviewId: number): Promise<Review | null> {
    console.log(
      "Fetching review from network (GraphQL) with reviewId:",
      reviewId
    );
    if (DEBUG_CONFIG.USE_MOCK_CHECKS) {
      return MockChecks.fetchReviewByIdMock(reviewId);
    }
    const response = await GraphQLService.query(
      GET_REVIEW_BY_ID,
      { reviewId },
      { fetchPolicy: "network-only" }
    );
    const reviewData = response.data?.review ?? null;
    console.log("Extracted reviewData from response:", reviewData);
    return reviewData;
  }

  static saveReviewById(reviewId: number, review: Review): void {
    LocalStorageService.setReviewById(reviewId, review);
  }

  static async syncData(): Promise<void> {
    const isOnline = NetworkService.isOnline();
    if (!isOnline) {
      console.log("Device is offline, skipping sync");
      LocalStorageService.setOfflineMode(true);
      return;
    }

    try {
      LocalStorageService.setOfflineMode(false);
      console.log("Starting data synchronization...");

      const results = await Promise.allSettled([
        this.pullRemoteReviews(),
        this.processPendingSyncs(),
      ]);

      results.forEach((result, index) => {
        if (result.status === "rejected") {
          const taskName =
            index === 0 ? "pullRemoteReviews" : "processPendingSyncs";
          console.error(`${taskName} failed:`, result.reason);
        }
      });

      console.log("Data synchronization completed");
    } catch (error) {
      console.error("ChecksService.syncData error:", error);
    }
  }

  private static async pullRemoteReviews(): Promise<void> {
    const pageSize = 50;
    let hasNextPage = true;
    let afterCursor: string | undefined = undefined;
    const remoteNodes: Review[] = [];

    while (hasNextPage) {
      const page = await this.fetchReviews(
        undefined,
        { first: pageSize, after: afterCursor },
        [{ updatedAt: "DESC" }]
      );

      console.log(
        `Fetched page of reviews: nodes=${page.nodes.length}, hasNextPage=${page.pageInfo.hasNextPage}, endCursor=${page.pageInfo.endCursor}`
      );

      for (const lightReview of page.nodes || []) {
        const full = await this.fetchReviewById(lightReview.id);
        if (full) remoteNodes.push(full);
      }

      hasNextPage = Boolean(page.pageInfo?.hasNextPage);
      afterCursor = page.pageInfo?.endCursor || undefined;
    }

    const localReviews = LocalStorageService.getReviews() || {
      pageInfo: { hasNextPage: false, hasPreviousPage: false },
      nodes: [],
      totalCount: 0,
    };
    const localNodes = localReviews.nodes || [];

    const remoteIndexById = new Map<number, number>();
    for (let i = 0; i < remoteNodes.length; i++) {
      const r = remoteNodes[i];
      if (r && typeof r.id === "number") {
        remoteIndexById.set(r.id, i);
      }
    }

    const resultNodes: Review[] = remoteNodes.slice();
    for (const local of localNodes) {
      if (!local) continue;
      const idx = remoteIndexById.get(local.id as number);
      if (idx === undefined) {
        resultNodes.push(local);
      } else if (this.isReviewInProgress(local)) {
        resultNodes[idx] = local;
      }
    }

    console.log(
      `Merging complete. Result nodes: ${resultNodes.length}, original local: ${localNodes.length}`
    );

    const mergedConnection: ReviewsConnection = {
      pageInfo: { hasNextPage: false, hasPreviousPage: false },
      nodes: resultNodes,
      totalCount: resultNodes.length,
    };

    LocalStorageService.setReviews(mergedConnection);
  }

  private static isReviewInProgress(review: Review): boolean {
    return review.status === "in_progress" || review.status === "uploading";
  }

  static async processPendingSyncs(): Promise<void> {
    const pendingSyncs =
      (LocalStorageService.getPendingSyncs() as PendingSyncEntry[]) || [];
    if (pendingSyncs.length === 0) {
      return;
    }

    console.log(`Processing ${pendingSyncs.length} pending syncs...`);

    for (const sync of pendingSyncs) {
      try {
        switch (sync.action) {
          case "updateReviewStatus":
            await this.handleUpdateReviewStatusSync(sync);
            LocalStorageService.removePendingSync(sync.id);
            break;
          case "completeReview":
            await this.handleCompleteReviewSync(sync);
            LocalStorageService.removePendingSync(sync.id);
            break;
          case "sinkReviewFields":
            await this.handleSinkReviewFieldsSync(sync);
            LocalStorageService.removePendingSync(sync.id);
            break;
          default:
            LocalStorageService.removePendingSync(sync.id);
            break;
        }
      } catch (error) {
        console.error(`Failed to process sync ${sync.id}:`, error);
        throw error;
      }
    }
  }

  static async forceRefresh(): Promise<void> {
    const isOnline = NetworkService.isOnline();
    if (!isOnline) {
      throw new Error("Нет подключения к интернету");
    }

    try {
      LocalStorageService.clear();
      await this.syncData();
    } catch (error) {
      console.error("ChecksService.forceRefresh error:", error);
      throw error;
    }
  }

  private static async handleSinkReviewFieldsSync(
    sync: PendingSyncEntry
  ): Promise<void> {
    const payload = sync.data as PendingReviewSyncPayload;
    if (!payload || !payload.sinkInput?.items?.length) {
      return;
    }

    const response = await GraphQLService.mutate(SINK_REVIEW_FIELDS, {
      input: payload.sinkInput,
    });

    const fields = response.data?.sinkReviewFields?.fields ?? [];

    const uploadUrlMap = new Map<string, string>();
    fields.forEach((field: any) => {
      (field?.files || []).forEach((file: any) => {
        if (file?.uuid && file?.uploadUrl) {
          uploadUrlMap.set(file.uuid, file.uploadUrl);
        }
      });
    });

    const uploadTasks: FileUploadTask[] = [];
    (payload.files || []).forEach((file) => {
      const uploadUrl = uploadUrlMap.get(file.uuid);
      if (!uploadUrl) {
        return;
      }
      uploadTasks.push({
        ...file,
        uploadUrl,
      });
    });

    if (uploadTasks.length > 0) {
      await FileUploadService.uploadFiles(uploadTasks);
    }
  }

  private static async handleUpdateReviewStatusSync(
    sync: PendingSyncEntry
  ): Promise<void> {
    const data = sync.data ?? {};
    const reviewId = data.reviewId;
    const newStatus = data.newStatus as ReviewStatus | undefined;

    if (typeof reviewId !== "number" || !newStatus) {
      console.warn("Invalid payload for updateReviewStatus sync entry:", sync);
      return;
    }

    switch (newStatus) {
      case "in_progress":
        await GraphQLService.mutate(REVIEW_TO_PROGRESS, {
          input: { reviewId },
        });
        break;
      default:
        console.warn(
          `No remote handler for status ${newStatus}, skipping mutation`
        );
        break;
    }
  }

  private static async handleCompleteReviewSync(
    sync: PendingSyncEntry
  ): Promise<void> {
    const payload = sync.data as PendingReviewCompletionPayload;
    if (!payload || typeof payload.reviewId !== "number") {
      console.warn("Invalid payload for completeReview sync entry:", sync);
      return;
    }

    const { reviewId, locations = [], summary } = payload;

    if (Array.isArray(locations) && locations.length > 0) {
      await GraphQLService.mutate(ADD_REVIEW_LOCATIONS, {
        input: {
          reviewId,
          items: locations,
        },
      });
    }

    const response = await GraphQLService.mutate(REVIEW_TO_UPLOADING, {
      input: {
        reviewId,
        fieldsCount: summary?.fieldsCount ?? 0,
        locationsCount:
          summary?.locationsCount ??
          (Array.isArray(locations) ? locations.length : 0),
        filesCount: summary?.filesCount ?? 0,
      },
    });

    const updatedReview = (response.data?.reviewToUploading ??
      null) as Review | null;
    if (updatedReview) {
      LocalStorageService.setReviewById(reviewId, updatedReview);
    }
  }

  static getSyncStatus(): {
    lastSyncTime: number;
    isOfflineMode: boolean;
    pendingSyncCount: number;
  } {
    return {
      lastSyncTime: LocalStorageService.getLastSyncTime(),
      isOfflineMode: LocalStorageService.isOfflineMode(),
      pendingSyncCount: LocalStorageService.getPendingSyncs().length,
    };
  }

  static async clearCache(): Promise<void> {
    try {
      LocalStorageService.clear();
      console.log("Cache cleared successfully");
    } catch (error) {
      console.error("ChecksService.clearCache error:", error);
      throw error;
    }
  }

  static async updateReviewStatus(
    reviewId: number,
    newStatus: ReviewStatus
  ): Promise<void> {
    try {
      const review = await this.getReviewById(reviewId);
      if (!review) {
        throw new Error("Проверка не найдена");
      }

      const updatedReview = { ...review, status: newStatus };

      LocalStorageService.setReviewById(reviewId, updatedReview);
      LocalStorageService.removePendingSyncByFilter(
        (sync) =>
          sync.action === "updateReviewStatus" &&
          sync.data?.reviewId === reviewId
      );
      LocalStorageService.addPendingSync("updateReviewStatus", {
        reviewId,
        oldStatus: review.status,
        newStatus,
        timestamp: Date.now(),
      });

      console.log(
        `Review ${reviewId} status updated from ${review.status} to ${newStatus}`
      );
    } catch (error) {
      console.error("ChecksService.updateReviewStatus error:", error);
      throw error;
    }
  }

  static async startReview(reviewId: number): Promise<void> {
    await this.updateReviewStatus(reviewId, "in_progress");
  }

  static async completeReview(reviewId: number): Promise<void> {
    try {
      const review =
        (await this.getReviewById(reviewId)) ??
        (await this.getReviewById(reviewId, {
          forceNetwork: true,
          autoSave: false,
        }));
      if (!review) {
        throw new Error("Проверка не найдена");
      }

      const mediaItems = await MediaManager.listItemsForReview(reviewId);
      const locationItems = mediaItems
        .map((item) => item.location)
        .filter((loc): loc is NonNullable<typeof loc> => Boolean(loc))
        .map((loc) => {
          const accuracyRaw = Number.isFinite(loc.accuracyMeters)
            ? Math.round(loc.accuracyMeters)
            : 0;
          const accuracy = Math.max(0, accuracyRaw);
          const madeIn =
            typeof loc.timestamp === "number" && !Number.isNaN(loc.timestamp)
              ? Math.floor(loc.timestamp / 1000)
              : Math.floor(Date.now() / 1000);
          return {
            latitude: loc.latitude,
            longitude: loc.longitude,
            accuracy,
            madeIn,
          };
        });

      const toNonNegativeInt = (value: unknown): number => {
        const num = typeof value === "number" ? value : Number(value ?? 0);
        if (!Number.isFinite(num) || Number.isNaN(num)) {
          return 0;
        }
        return Math.max(0, Math.round(num));
      };

      const filesCountSource =
        mediaItems.length ||
        review?.expectedFilesCount ||
        (Array.isArray(review?.fields) ? review?.fields.length : 0) ||
        0;
      const filesCount = toNonNegativeInt(filesCountSource);

      const locationsCountSource =
        locationItems.length ||
        review?.expectedLocationsCount ||
        (Array.isArray(review?.locations) ? review?.locations.length : 0) ||
        0;
      const locationsCount = toNonNegativeInt(locationsCountSource);

      const fieldsCountSource =
        review?.expectedFieldsCount ||
        (Array.isArray(review?.fields) ? review?.fields.length : 0) ||
        0;
      const fieldsCount = toNonNegativeInt(fieldsCountSource);

      const completionPayload: PendingReviewCompletionPayload = {
        reviewId,
        locations: locationItems,
        summary: {
          fieldsCount,
          locationsCount,
          filesCount,
        },
      };

      LocalStorageService.removePendingSyncByFilter(
        (sync) =>
          sync.action === "completeReview" && sync.data?.reviewId === reviewId
      );
      LocalStorageService.addPendingSync("completeReview", completionPayload);

      LocalStorageService.setReviewById(reviewId, {
        ...review,
        status: "uploading",
      } as Review);

      await this.enqueueSinkReviewFields(reviewId, review);
    } catch (error: any) {
      console.error("ChecksService.completeReview error:", error);
      throw new Error(error?.message || "Ошибка при завершении проверки");
    }
  }

  private static async enqueueSinkReviewFields(
    reviewId: number,
    baseReview?: Review | null
  ): Promise<void> {
    try {
      const review = baseReview ?? (await this.getReviewById(reviewId));
      if (!review) return;

      const payload = await this.buildSinkReviewFieldsPayload(review);
      if (!payload) {
        return;
      }

      LocalStorageService.removePendingSyncByFilter(
        (sync) =>
          sync.action === "sinkReviewFields" && sync.data?.reviewId === reviewId
      );

      LocalStorageService.addPendingSync("sinkReviewFields", payload);
    } catch (error) {
      console.error("ChecksService.enqueueSinkReviewFields error:", error);
    }
  }

  private static async buildSinkReviewFieldsPayload(
    review: Review
  ): Promise<PendingReviewSyncPayload | null> {
    const reviewId = review.id;
    const sectionsBundle = await ReviewSectionsService.ensureSectionsCached(
      reviewId
    );
    const sections = sectionsBundle.sections || [];

    const reviewFieldsMap = new Map<number, { uuid: string; data?: string }>();
    (review.fields || []).forEach((field: any) => {
      if (
        field &&
        typeof field.reviewTemplateFieldId === "number" &&
        typeof field.id === "string"
      ) {
        reviewFieldsMap.set(field.reviewTemplateFieldId, {
          uuid: field.id,
          data: field.data,
        });
      }
    });

    const formDataEntries = LocalStorageService.getFormDataByReview(reviewId);
    const formDataMap = new Map<string, Record<string, any>>();
    formDataEntries.forEach((entry) => {
      const key = `${entry.sectionId}_${entry.stepIndex}`;
      formDataMap.set(key, entry.formData || {});
    });

    const items: SinkReviewFieldItemInputPayload[] = [];
    const files: PendingFileDescriptor[] = [];
    const processedFields = new Set<number>();

    for (const section of sections) {
      const steps = section?.steps || [];
      for (let stepIndex = 0; stepIndex < steps.length; stepIndex++) {
        const step = steps[stepIndex];
        if (!step?.fields) continue;

        const formKey = `${section.id}_${stepIndex}`;
        const formData = formDataMap.get(formKey) || {};

        for (const field of step.fields) {
          if (!field || typeof field.id !== "number") continue;
          if (processedFields.has(field.id)) continue;
          processedFields.add(field.id);

          const fieldKey = field.id.toString();
          const storedValue = formData[fieldKey];
          const reviewFieldMeta = reviewFieldsMap.get(field.id);
          const fieldUuid = reviewFieldMeta?.uuid ?? this.generateUuid();

          let filesForField: SinkReviewFieldFileInput[] = [];
          let valueForSerialization: any = storedValue;

          if (field.type === "file") {
            const mediaKey = MediaManager.buildFieldKey({
              reviewId,
              sectionId: section.id,
              stepIndex,
              fieldId: field.id,
            });
            const mediaItems = await MediaManager.listItems(mediaKey);
            if (mediaItems.length > 0) {
              filesForField = mediaItems.map((item: EncryptedMediaItem) => {
                const descriptor = {
                  uuid: item.id,
                  fileName: this.deriveFileName(item),
                  path: item.path,
                  mimeType: item.mimeType,
                  size: item.sizeBytes,
                };
                files.push(descriptor);
                return {
                  uuid: descriptor.uuid,
                  fileName: descriptor.fileName,
                };
              });
              valueForSerialization = filesForField.map((file) => file.uuid);
            }

            if (
              (valueForSerialization === undefined ||
                valueForSerialization === null) &&
              filesForField.length === 0 &&
              reviewFieldMeta?.data
            ) {
              valueForSerialization = reviewFieldMeta.data;
            }
          }

          const dataString =
            valueForSerialization !== undefined
              ? this.formatFieldData(valueForSerialization)
              : typeof reviewFieldMeta?.data === "string"
              ? reviewFieldMeta.data
              : this.formatFieldData(null);

          items.push({
            uuid: fieldUuid,
            reviewTemplateFieldId: field.id,
            data: dataString,
            files: filesForField,
          });
        }
      }
    }

    if (!items.length) {
      return null;
    }

    return {
      reviewId,
      sinkInput: {
        reviewId,
        items,
      },
      files,
    };
  }

  private static formatFieldData(value: any): string {
    if (value === undefined || value === null) {
      return JSON.stringify(null);
    }
    if (typeof value === "string") {
      return value;
    }
    return JSON.stringify(value);
  }

  private static deriveFileName(item: EncryptedMediaItem): string {
    const fromOriginal =
      item.originalPath?.split("/").pop() ||
      item.originalPath?.split("\\").pop();
    const fromPath =
      item.path?.split("/").pop() || item.path?.split("\\").pop();

    if (fromOriginal && fromOriginal.trim().length > 0) {
      return fromOriginal;
    }

    if (fromPath && fromPath.trim().length > 0) {
      return fromPath;
    }

    const extension =
      item.mimeType === "image/png"
        ? ".png"
        : item.mimeType === "image/webp"
        ? ".webp"
        : ".jpg";

    return `${item.id}${extension}`;
  }

  private static generateUuid(): string {
    if (typeof (crypto as any).randomUUID === "function") {
      return (crypto as any).randomUUID();
    }

    const bytes = crypto.randomBytes(16);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes)
      .map((b: number) => b.toString(16).padStart(2, "0"))
      .join("");
    return `${hex.substring(0, 8)}-${hex.substring(8, 12)}-${hex.substring(
      12,
      16
    )}-${hex.substring(16, 20)}-${hex.substring(20)}`;
  }
}

export default ChecksService;
