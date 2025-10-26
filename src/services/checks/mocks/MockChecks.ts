import {
  Review,
  ReviewsConnection,
  ReviewStatus,
  ReviewTemplate,
  ReviewTemplateField,
  ReviewTemplateStep,
} from "../../../@types/graphql/Types";

const nowIso = () => new Date().toISOString();

const templateFlat: ReviewTemplate = {
  id: 101,
  title: "Проверка (без разделов)",
  type: "public",
  branchUuid: "b6f3b1a2-4b7c-4a0a-92d9-5f3d9bb0a111",
  createdAt: nowIso(),
  updatedAt: nowIso(),
  steps: [
    {
      id: 1001,
      title: "Общие сведения",
      description: "Базовая информация",
      branchUuid: "8b9a8f1e-6a2d-4f19-9c0f-0e1a2b3c4d10",
      templateId: 101,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      fields: [
        field(
          "Адрес осмотра",
          "1a2b3c4d-5e6f-4a1b-9c8d-7e6f5d4c3b21",
          "text",
          true
        ),
        field(
          "Ответственный",
          "2b3c4d5e-6f7a-4b2c-8d9e-7c6b5a4d3e22",
          "text",
          true
        ),
        field(
          "Контактный телефон",
          "3c4d5e6f-7a8b-4c3d-9e0f-8d7c6b5a4e23",
          "text",
          false
        ),
      ],
    },
    {
      id: 1002,
      title: "Проверка безопасности",
      description: "Основные требования",
      branchUuid: "9c0d1e2f-7b8c-4d3e-9f10-9e8d7c6b5a24",
      templateId: 101,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      fields: [
        field(
          "Состояние проходов",
          "4d5e6f7a-8b9c-4d3e-9f10-0a9b8c7d6e25",
          "text",
          true
        ),
        field(
          "Замечания",
          "5e6f7a8b-9c0d-4e3f-8011-1b0a9c8d7e26",
          "text",
          false
        ),
      ],
    },
    {
      id: 1003,
      title: "Итог",
      description: "Результаты проверки",
      branchUuid: "0a1b2c3d-8c9d-4e3f-8122-2c1b0a9d8e27",
      templateId: 101,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      fields: [
        field(
          "Итоговый статус",
          "6f7a8b9c-0d1e-4f30-8233-3d2c1b0a9e28",
          "text",
          true
        ),
        field("Подпись", "7a8b9c0d-1e2f-4031-8344-4e3d2c1b0a29", "text", false),
      ],
    },
  ],
};

// Build a flat steps array including parents and their children with parentReviewTemplateStepId set.
const parent1 = stepParent(
  2001,
  "Секция: Входная группа",
  "Раздел для входной группы",
  []
);
const child11 = stepChild(2101, 2001, "Шаг 1.1 — Дверь", "Проверка двери", [
  field(
    "Состояние двери",
    "8b0c1d2e-3f40-4112-86de-9f8e7d6c5b32",
    "text",
    true
  ),
  field("Примечания", "9c1d2e3f-4051-4213-87ef-a08f9e7d6c33", "text", false),
  field("Фото двери", "a1b2c3d4-5e6f-4718-8b9c-0d1e2f3a4b45", "file", false, {
    fileType: {
      photo: { min: 1, max: 5 },
    },
  }),
]);
const child12 = stepChild(2102, 2001, "Шаг 1.2 — Холл", "Проверка холла", [
  field("Освещение", "0d2e3f40-5162-4314-8810-b19fa08e7d35", "text", true),
]);

const parent2 = stepParent(
  2002,
  "Секция: Оборудование",
  "Раздел для оборудования",
  []
);
const child21 = stepChild(2201, 2002, "Шаг 2.1 — Лифт", "Проверка лифта", [
  field(
    "Работоспособность",
    "1e3f4051-6273-4415-8943-e4c3b2a10938",
    "text",
    true
  ),
  field("Шум", "2f405162-7384-4516-8a54-f5d4c3b21039", "text", false),
]);

const templateSections: ReviewTemplate = {
  id: 102,
  title: "Проверка (с разделами)",
  type: "public",
  branchUuid: "c7e4a2b3-5d6e-4f0a-83ab-6c5d4e3f2a12",
  createdAt: nowIso(),
  updatedAt: nowIso(),
  steps: [parent1, child11, child12, parent2, child21],
};

function field(
  title: string,
  branchUuid: string,
  type: any,
  isRequired: boolean,
  parameters?: any
): ReviewTemplateField {
  return {
    id: Math.floor(Math.random() * 1000000),
    title,
    branchUuid,
    templateId: 0,
    type,
    parameters: parameters || {},
    isRequired,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  } as any;
}

function stepParent(
  id: number,
  title: string,
  description: string,
  children: ReviewTemplateStep[]
): ReviewTemplateStep {
  return {
    id,
    title,
    description,
    branchUuid: `parent-${id}`,
    templateId: 102,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    fields: [],
    // no parentReviewTemplateStepId for section parent
    ...(children && children.length ? {} : {}),
  } as any;
}

function stepChild(
  id: number,
  parentId: number,
  title: string,
  description: string,
  fields: ReviewTemplateField[]
): ReviewTemplateStep {
  return {
    id,
    title,
    description,
    branchUuid: `child-${id}`,
    parentReviewTemplateStepId: parentId,
    templateId: 102,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    fields,
  } as any;
}

const baseReview = (
  id: number,
  status: ReviewStatus,
  template: ReviewTemplate
): Review => ({
  id,
  uuid: `00000000-0000-0000-0000-${id.toString().padStart(12, "0")}`,
  templateId: template.id,
  status,
  objectId: 1,
  createdAt: nowIso(),
  updatedAt: nowIso(),
  template,
});

const reviewsList: Review[] = [
  baseReview(5001, "requested", templateFlat),
  baseReview(5002, "in_progress", templateFlat),
  baseReview(6001, "requested", templateSections),
  baseReview(6002, "in_progress", templateSections),
  baseReview(7001, "uploading", templateFlat),
];

export const MockChecks = {
  async fetchReviewsMock(
    filter?: { status?: ReviewStatus },
    _pagination?: any,
    _order?: any
  ): Promise<ReviewsConnection> {
    const nodes = reviewsList.filter((r) =>
      filter?.status ? r.status === filter.status : true
    );
    return {
      pageInfo: { hasNextPage: false, hasPreviousPage: false },
      nodes,
      totalCount: nodes.length,
    };
  },

  async fetchReviewByIdMock(reviewId: number): Promise<Review | null> {
    const found = reviewsList.find((r) => r.id === reviewId) || null;
    return found;
  },
};
