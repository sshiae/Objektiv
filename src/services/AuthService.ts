import { Mutation, MutationLoginArgs, User } from "../@types/graphql/Schema";
import { DEBUG_CONFIG } from "../config/Debug";
import { apolloClient } from "../graphql/ApolloClient";
import LOGIN_MUTATION from "../graphql/mutations/AuthMutation";
import MockAuthService from "./mock/MockAuthService";
import StorageService from "./StorageService";

export interface AuthResult {
  accessToken: string;
  refreshToken?: string;
  user: User;
}

class AuthService {
  static async login(email: string, password: string): Promise<AuthResult> {
    let payload;

    if (DEBUG_CONFIG.USE_MOCK_AUTH) {
      console.log("🔧 Using mock auth service");
      payload = await MockAuthService.login(email, password);
    } else {
      console.log("🌐 Using real GraphQL mutations");
      const res = await apolloClient.mutate<Mutation, MutationLoginArgs>({
        mutation: LOGIN_MUTATION,
        variables: { email, password },
      });
      payload = res.data?.login;
      if (!payload) {
        throw new Error("Произошла ошибка при попытке авторизоваться");
      }
    }

    const { accessToken, refreshToken } = payload;
    const user: User = payload.user;

    await StorageService.saveToken(accessToken, refreshToken ?? null);
    await StorageService.saveUser(user);

    return {
      accessToken,
      refreshToken: refreshToken ?? undefined,
      user,
    };
  }

  static async logout(): Promise<void> {
    await StorageService.clearTokens();
  }

  static async getCurrentUser(): Promise<{
    accessToken: string;
    user: User;
  } | null> {
    const [accessToken, user] = await Promise.all([
      StorageService.getAccessToken(),
      StorageService.getUser(),
    ]);

    if (accessToken && user) {
      return { accessToken, user };
    }

    return null;
  }
}

export default AuthService;
