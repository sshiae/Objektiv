require("dotenv").config();

const GRAPHQL_URL =
  process.env.GRAPHQL_URL || "graphql/SchemaPlaceholder.graphql";
const OUTPUT_FILE = "graphql/__generated__/graphql.tsx";

module.exports = {
  schema: process.env.CODEGEN_TOKEN
    ? {
        [GRAPHQL_URL]: {
          headers: {
            Authorization: `Bearer ${process.env.CODEGEN_TOKEN}`,
          },
        },
      }
    : GRAPHQL_URL,
  documents: ["src/**/*.graphql", "src/**/*.{ts,tsx}"],
  generates: {
    [OUTPUT_FILE]: {
      plugins: [
        "typescript",
        "typescript-operations",
        "typescript-react-apollo",
      ],
      config: {
        withHooks: true,
        reactApolloVersion: 3,
      },
    },
  },
  ignoreNoDocuments: true,
};
