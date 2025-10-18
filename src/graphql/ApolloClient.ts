import { ApolloClient, ApolloLink, InMemoryCache } from "@apollo/client";
import { HttpLink } from "@apollo/client/link/http";
import { Observable } from "@apollo/client/utilities";
import GraphQLDecorator from "../services/graphql/GraphQLDecorator";
import StorageService from "../services/local/StorageService";
import { rootStore } from "../store/RootStore";
import { navigateToLogin } from "../utils/NavigationUtils";

const httpLink = new HttpLink({
  uri: "https://objectiv.dilap.ru/mobile/graphql",
});

const authLink = new ApolloLink((operation, forward) => {
  return new Observable((observer) => {
    StorageService.getAccessToken().then((token) => {
      operation.setContext({
        headers: {
          ...operation.getContext().headers,
          authorization: token ? `Bearer ${token}` : "",
        },
      });
      forward(operation).subscribe(observer);
    });
  });
});

const apolloClient = new ApolloClient({
  link: ApolloLink.from([authLink as ApolloLink, httpLink]),
  cache: new InMemoryCache(),
});

export const graphqlDecorator = new GraphQLDecorator(apolloClient, {
  maxRetries: 3,
  retryDelay: 1000,
  onTokenRefresh: () => {
    console.log("Token refreshed successfully");
  },
  onTokenRefreshError: (error) => {
    console.error("Token refresh failed:", error);
  },
  onLogoutRequired: () => {
    console.log("Logout required due to expired refresh token");
    rootStore.authStore.forceLogout();
    navigateToLogin();
  },
});

export { apolloClient };
