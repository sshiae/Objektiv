import { DocumentNode, OperationVariables } from "@apollo/client";
import { graphqlDecorator } from "../graphql/ApolloClient";

class GraphQLService {
  static async query<TVariables = OperationVariables>(
    query: DocumentNode,
    variables?: TVariables,
    options?: any,
  ) {
    return graphqlDecorator.query({
      query,
      variables,
      ...options,
    });
  }

  static async mutate<TVariables = OperationVariables>(
    mutation: DocumentNode,
    variables?: TVariables,
    options?: any,
  ) {
    return graphqlDecorator.mutate({
      mutation,
      variables,
      ...options,
    });
  }

  static watchQuery<TVariables = OperationVariables>(
    query: DocumentNode,
    variables?: TVariables,
    options?: any,
  ) {
    return graphqlDecorator.watchQuery({
      query,
      variables,
      ...options,
    });
  }

  static subscribe<TVariables = OperationVariables>(
    query: DocumentNode,
    variables?: TVariables,
    options?: any,
  ) {
    return graphqlDecorator.subscribe({
      query,
      variables,
      ...options,
    });
  }

  static getClient() {
    return graphqlDecorator.getClient();
  }

  static resetRefreshState() {
    graphqlDecorator.resetRefreshState();
  }
}

export default GraphQLService;
