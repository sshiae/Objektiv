import { ApolloClient, OperationVariables } from "@apollo/client";
import AuthService from "./AuthService";

export interface GraphQLDecoratorConfig {
  maxRetries?: number;
  retryDelay?: number;
  onTokenRefresh?: () => void;
  onTokenRefreshError?: (error: Error) => void;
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
    };
  }

  async query<
    T = any,
    TVariables extends OperationVariables = OperationVariables,
  >(options: ApolloClient.QueryOptions<T, TVariables>) {
    return this.executeWithTokenRefresh(async () => {
      return this.client.query(options);
    });
  }

  async mutate<
    T = any,
    TVariables extends OperationVariables = OperationVariables,
  >(options: ApolloClient.MutateOptions<T, TVariables>) {
    return this.executeWithTokenRefresh(async () => {
      return this.client.mutate(options);
    });
  }

  watchQuery<
    T = any,
    TVariables extends OperationVariables = OperationVariables,
  >(options: ApolloClient.WatchQueryOptions<T, TVariables>): any {
    return this.client.watchQuery(options);
  }

  subscribe<
    T = any,
    TVariables extends OperationVariables = OperationVariables,
  >(options: any): any {
    return this.client.subscribe(options);
  }

  private async executeWithTokenRefresh<T>(
    operation: () => Promise<T>,
    retryCount = 0,
  ): Promise<T> {
    try {
      return await operation();
    } catch (error: any) {
      if (this.isAuthError(error) && retryCount < this.config.maxRetries) {
        console.log(
          `Auth error detected, attempt ${retryCount + 1}/${this.config.maxRetries}`,
        );

        await this.refreshTokenIfNeeded();

        if (this.config.retryDelay > 0) {
          await this.delay(this.config.retryDelay);
        }

        return this.executeWithTokenRefresh(operation, retryCount + 1);
      }

      throw error;
    }
  }

  private isAuthError(error: any): boolean {
    if (!error) return false;

    const errorMessage = error.message?.toLowerCase() || "";
    const errorCode = error.code || error.statusCode || error.status;

    return (
      errorCode === 401 ||
      errorCode === "UNAUTHENTICATED" ||
      errorMessage.includes("unauthorized") ||
      errorMessage.includes("unauthenticated") ||
      errorMessage.includes("token") ||
      errorMessage.includes("expired") ||
      errorMessage.includes("invalid") ||
      errorMessage.includes("not authorized to access this resource") ||
      (error.graphQLErrors &&
        error.graphQLErrors.some(
          (e: any) =>
            e.extensions?.code === "UNAUTHENTICATED" ||
            e.message?.toLowerCase().includes("unauthorized") ||
            e.message
              ?.toLowerCase()
              .includes("not authorized to access this resource"),
        ))
    );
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
      await AuthService.refreshToken();
      this.config.onTokenRefresh();
      console.log("Access token refreshed successfully");
    } catch (error) {
      console.error("Failed to refresh token:", error);
      this.config.onTokenRefreshError(error as Error);
      throw error;
    } finally {
      this.isRefreshing = false;
      this.refreshPromise = null;
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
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
