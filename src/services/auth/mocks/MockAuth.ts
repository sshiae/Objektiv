import { User } from "../../../@types/graphql/Schema";

export interface MockAuthResult {
  token: string;
  refreshToken: string;
  userId: number;
  login: string;
  name: string;
  expiresAt: string;
  refreshTokenExpiresAt: string;
}

const now = () => new Date();
const addMinutes = (d: Date, minutes: number) =>
  new Date(d.getTime() + minutes * 60000);

export const MOCK_USERS: User[] = [
  {
    id: "1",
    login: "user1",
    name: "Иван Пользователь",
    email: "user1@example.com",
    password: "Passw0rd!",
  },
  {
    id: "2",
    login: "user2",
    name: "Мария Пользователь",
    email: "user2@example.com",
    password: "Passw0rd!",
  },
];

const buildTokens = (user: User): MockAuthResult => {
  const issuedAt = now();
  const accessExp = addMinutes(issuedAt, 60);
  const refreshExp = addMinutes(issuedAt, 60 * 24 * 14);
  return {
    token: `mock-access-token-${user.id}-${issuedAt.getTime()}`,
    refreshToken: `mock-refresh-token-${user.id}-${issuedAt.getTime()}`,
    userId: Number(user.id),
    login: user.login,
    name: user.name,
    expiresAt: accessExp.toISOString(),
    refreshTokenExpiresAt: refreshExp.toISOString(),
  };
};

export const MockAuth = {
  async login(login: string, password: string): Promise<MockAuthResult> {
    const user = MOCK_USERS.find(
      (u) => u.login === login && (u.password || "") === password
    );
    if (!user) {
      throw new Error("Неверный логин или пароль (mock)");
    }
    return buildTokens(user);
  },

  async refresh(refreshToken: string): Promise<MockAuthResult> {
    const match = /mock-refresh-token-(\d+)-/.exec(refreshToken);
    const userId = match ? match[1] : undefined;
    const user = MOCK_USERS.find((u) => u.id === userId) || MOCK_USERS[0];
    return buildTokens(user);
  },

  getUserById(id: number): User | null {
    const u = MOCK_USERS.find((x) => Number(x.id) === id);
    return u || null;
  },
};
