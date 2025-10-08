import { ApolloClient, ApolloLink, InMemoryCache } from "@apollo/client";
import { HttpLink } from "@apollo/client/link/http";
import { Observable } from "@apollo/client/utilities";
import GraphQLDecorator from "../services/GraphQLDecorator";
import StorageService from "../services/StorageService";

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

const errorLink = new ApolloLink((operation, forward) => {
  return new Observable((observer) => {
    forward(operation).subscribe({
      next: (response: any) => {
        if (response.errors) {
          response.errors.forEach(
            ({ message, locations, path, extensions }: any) => {
              console.log(
                `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`,
              );

              if (
                extensions?.code === "UNAUTHENTICATED" ||
                message.includes("unauthorized")
              ) {
                console.log(
                  "Unauthenticated error detected, token refresh may be needed",
                );
              }
            },
          );
        }
        observer.next(response);
      },
      error: (error: any) => {
        console.log(`[Network error]: ${error}`);
        observer.error(error);
      },
      complete: () => {
        observer.complete();
      },
    });
  });
});

const apolloClient = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink as ApolloLink, httpLink]),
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
});
export { apolloClient };
