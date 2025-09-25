import { AuthProvider } from "@/features/auth/context/AuthContext";
import { apolloClient } from "@/graphql/apolloClient";
import { ApolloProvider } from "@apollo/client/react";
import { Stack } from "expo-router";
import React from "react";

export default function RootLayout() {
  return (
    <ApolloProvider client={apolloClient}>
      <AuthProvider>
        <Stack />
      </AuthProvider>
    </ApolloProvider>
  );
}
