import { User } from "../@types/graphql/Schema";

// Моковые пользователи для тестирования
const MOCK_USERS = [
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

// Генерируем простой токен на основе email и времени
const generateMockToken = (email: string): string => {
  const timestamp = Date.now();
  return btoa(`${email}:${timestamp}:mock`);
};

class MockAuthService {
  static login = async (email: string, password: string) => {
    // Имитируем задержку сети
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const user = MOCK_USERS.find(
      (u) => u.email === email && u.password === password,
    );

    if (!user) {
      throw new Error("Неверный email или пароль");
    }

    const accessToken = generateMockToken(email);
    const refreshToken = generateMockToken(`${email}:refresh`);

    // Возвращаем данные в том же формате, что и GraphQL мутация
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        login: user.login,
        name: user.name,
      } as User,
    };
  };
}

export default MockAuthService;
