import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";
import { SetContextLink } from "@apollo/client/link/context";
import { getAccessToken } from "../features/auth/services/authService";

const httpLink = new HttpLink({
  uri: process.env.GRAPHQL_URL,
});

const authLink = new SetContextLink(async ({ headers }, _) => {
  const token = await getAccessToken();
  return {
    headers: {
      headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  };
});

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([authLink as ApolloLink, httpLink]),
  cache: new InMemoryCache(),
});
