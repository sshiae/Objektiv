import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";
import { SetContextLink } from "@apollo/client/link/context";
import StorageService from "../services/StorageService";

const httpLink = new HttpLink({
  uri: "https://objectiv.dilap.ru/mobile/graphql",
});

const authLink = new SetContextLink(async ({ headers }, _) => {
  const token = await StorageService.getAccessToken();
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  };
});

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([authLink as ApolloLink, httpLink]),
  cache: new InMemoryCache(),
});
