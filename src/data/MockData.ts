import { Review, ReviewSection, StepData } from "../@types/graphql/CheckTypes";
import { User } from "../@types/graphql/Schema";

export const mockReviews: Review[] = [
  {
    id: 1,
    uuid: "review-uuid-1",
    template_id: 1,
    object_id: 1,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
    status: "Assigned",
    template: {
      id: 1,
      title: "Экспресс осмотр",
      type: "express",
      branch_uuid: "branch-1",
      steps: [],
    },
    object: {
      id: 1,
      object_type_id: 1,
      properties: {},
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
      object_type: {
        id: 1,
        title: "Жилое здание",
        title_template: "Жилое здание #{id}",
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
      },
    },
  },
  {
    id: 2,
    uuid: "review-uuid-2",
    template_id: 2,
    object_id: 2,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
    status: "In progress",
    template: {
      id: 2,
      title: "Полная проверка",
      type: "full",
      branch_uuid: "branch-2",
      steps: [],
    },
    object: {
      id: 2,
      object_type_id: 2,
      properties: {},
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
      object_type: {
        id: 2,
        title: "Коммерческое здание",
        title_template: "Коммерческое здание #{id}",
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
      },
    },
  },
  {
    id: 3,
    uuid: "review-uuid-3",
    template_id: 3,
    object_id: 3,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
    status: "Ready for review",
    template: {
      id: 3,
      title: "Техническая проверка",
      type: "technical",
      branch_uuid: "branch-3",
      steps: [],
    },
    object: {
      id: 3,
      object_type_id: 3,
      properties: {},
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
      object_type: {
        id: 3,
        title: "Промышленное здание",
        title_template: "Промышленное здание #{id}",
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
      },
    },
  },
];

export const mockUsers: User[] = [
  {
    id: "1",
    email: "test@example.com",
    password: "123456",
    name: "Тестовый Пользователь",
    login: "test@example.com",
  },
  {
    id: "2",
    email: "admin@example.com",
    password: "admin123",
    name: "Администратор",
    login: "admin@example.com",
  },
  {
    id: "3",
    email: "user@example.com",
    password: "password",
    name: "Обычный Пользователь",
    login: "user@example.com",
  },
];

export const mockReviewSections: ReviewSection[] = [
  {
    id: 1,
    title: "Подготовка",
    description: "Подготовительные работы",
    completed_steps: 0,
    total_steps: 10,
    steps: [],
  },
  {
    id: 2,
    title: "Верификация",
    description: "Проверка документов",
    completed_steps: 0,
    total_steps: 10,
    steps: [],
  },
  {
    id: 3,
    title: "Завершение",
    description: "Финальная проверка",
    completed_steps: 0,
    total_steps: 10,
    steps: [],
  },
];

export const mockStepData: StepData = {
  id: 1,
  title: "Шаг 1",
  fields: [
    {
      id: 1,
      title: "Название поля",
      type: "string",
      is_required: true,
      branch_uuid: "mock-branch-1",
      template_id: 1,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
      parameters: {
        regexp: "^[a-zA-Zа-яА-Я\\s]+$",
        placeholder: "Введите название",
      },
    },
    {
      id: 2,
      title: "Описание",
      type: "text",
      is_required: false,
      branch_uuid: "mock-branch-2",
      template_id: 1,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
      parameters: {
        placeholder: "Введите описание",
      },
    },
    {
      id: 3,
      title: "Локация",
      type: "location",
      is_required: true,
      branch_uuid: "mock-branch-3",
      template_id: 1,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
      parameters: {
        placeholder: "Введите количество",
      },
    },
    {
      id: 4,
      title: "Дата",
      type: "date",
      is_required: false,
      branch_uuid: "mock-branch-4",
      template_id: 1,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
      parameters: {},
    },
    {
      id: 6,
      title: "Файл",
      type: "file",
      is_required: false,
      branch_uuid: "mock-branch-6",
      template_id: 1,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
      parameters: {
        file_type: {
          photo: {
            max: 3,
            min: 1,
          },
        },
      },
    },
    {
      id: 5,
      title: "Выбор",
      type: "select",
      is_required: true,
      branch_uuid: "mock-branch-5",
      template_id: 1,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
      parameters: {
        options: [
          { uuid: "option1", title: "Вариант 1" },
          { uuid: "option2", title: "Вариант 2" },
          { uuid: "option3", title: "Вариант 3" },
        ],
      },
    },
  ],
};
