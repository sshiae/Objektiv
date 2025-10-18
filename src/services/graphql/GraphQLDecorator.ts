import { ApolloClient, OperationVariables } from "@apollo/client";
import AuthService from "../auth/AuthService";

export interface GraphQLDecoratorConfig {
  maxRetries?: number;
  retryDelay?: number;
  onTokenRefresh?: () => void;
  onTokenRefreshError?: (error: Error) => void;
  onLogoutRequired?: () => void;
}

class GraphQLDecorator {
  private client: ApolloClient;
  private config: Required<GraphQLDecoratorConfig>;
  private isRefreshing = false;
  private refreshPromise: Promise<void> | null = null;

  constructor(client: ApolloClient, config: GraphQLDecoratorConfig = {}) {
    this.client = client;
    this.config = {
      maxRetries: config.maxRetries ?? 3,
      retryDelay: config.retryDelay ?? 1000,
      onTokenRefresh: config.onTokenRefresh ?? (() => {}),
      onTokenRefreshError:
        config.onTokenRefreshError ??
        ((error) => console.error("Token refresh error:", error)),
      onLogoutRequired: config.onLogoutRequired ?? (() => {}),
    };
  }

  async query<
    T = any,
    TVariables extends OperationVariables = OperationVariables
  >(options: ApolloClient.QueryOptions<T, TVariables>) {
    await this.ensureValidToken();
    return this.executeWithRetry(async () => {
      return this.client.query(options);
    });
  }

  async mutate<
    T = any,
    TVariables extends OperationVariables = OperationVariables
  >(options: ApolloClient.MutateOptions<T, TVariables>) {
    await this.ensureValidToken();
    return this.executeWithRetry(async () => {
      return this.client.mutate(options);
    });
  }

  watchQuery<
    T = any,
    TVariables extends OperationVariables = OperationVariables
  >(options: ApolloClient.WatchQueryOptions<T, TVariables>): any {
    return this.client.watchQuery(options);
  }

  subscribe<
    T = any,
    TVariables extends OperationVariables = OperationVariables
  >(options: any): any {
    return this.client.subscribe(options);
  }

  private async ensureValidToken(): Promise<void> {
    try {
      const shouldRefresh = await AuthService.shouldRefreshToken();
      if (shouldRefresh) {
        console.log("Access token expired, refreshing...");
        await this.refreshTokenIfNeeded();
      }
    } catch (error) {
      console.error("Error ensuring valid token:", error);
      const isRefreshExpired = await AuthService.isRefreshTokenExpired();
      if (isRefreshExpired) {
        console.log("Refresh token expired, logout required");
        this.config.onLogoutRequired();
        throw new Error("Refresh token expired, logout required");
      }
      throw error;
    }
  }

  private async executeWithRetry<T>(
    operation: () => Promise<T>,
    retryCount = 0
  ): Promise<T> {
    try {
      return await operation();
    } catch (error: any) {
      const isRefreshExpired = await AuthService.isRefreshTokenExpired();
      if (isRefreshExpired) {
        console.log("Refresh token expired during request, logout required");
        this.config.onLogoutRequired();
        throw new Error("Refresh token expired, logout required");
      }

      if (retryCount < this.config.maxRetries) {
        console.log(
          `Request failed, attempt ${retryCount + 1}/${this.config.maxRetries}`
        );

        if (this.config.retryDelay > 0) {
          await this.delay(this.config.retryDelay);
        }

        return this.executeWithRetry(operation, retryCount + 1);
      }

      throw error;
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async refreshTokenIfNeeded(): Promise<void> {
    if (this.isRefreshing && this.refreshPromise) {
      return this.refreshPromise;
    }

    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshPromise = this.performTokenRefresh();
    }

    return this.refreshPromise!;
  }

  private async performTokenRefresh(): Promise<void> {
    try {
      console.log("Refreshing access token...");

      const isRefreshExpired = await AuthService.isRefreshTokenExpired();
      if (isRefreshExpired) {
        console.log("Refresh token expired, logout required");
        this.config.onLogoutRequired();
        throw new Error("Refresh token expired, logout required");
      }

      await AuthService.refreshToken();
      this.config.onTokenRefresh();
      console.log("Access token refreshed successfully");
    } catch (error) {
      console.error("Failed to refresh token:", error);
      if (
        error instanceof Error &&
        error.message.includes("Refresh token expired")
      ) {
        this.config.onLogoutRequired();
      }
      this.config.onTokenRefreshError(error as Error);
      throw error;
    } finally {
      this.isRefreshing = false;
      this.refreshPromise = null;
    }
  }

  resetRefreshState(): void {
    this.isRefreshing = false;
    this.refreshPromise = null;
  }

  getClient(): ApolloClient {
    return this.client;
  }
}

export default GraphQLDecorator;
