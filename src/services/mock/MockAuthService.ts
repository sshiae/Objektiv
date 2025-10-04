import { User } from "@/src/@types/graphql/Schema";
import { mockUsers } from "@/src/data/MockData";

// Генерируем простой токен на основе email и времени
const generateMockToken = (email: string): string => {
  const timestamp = Date.now();
  return btoa(`${email}:${timestamp}:mock`);
};

class MockAuthService {
  static login = async (email: string, password: string) => {
    // Имитируем задержку сети
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const user = mockUsers.find(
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
