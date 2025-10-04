require("dotenv").config();

const GRAPHQL_URL =
  process.env.GRAPHQL_URL || "graphql/SchemaPlaceholder.graphql";
const OUTPUT_FILE = "graphql/__generated__/graphql.tsx";

// Build headers from env
const authHeaderName = process.env.CODEGEN_AUTH_HEADER || "Authorization";
const baseAuthHeader = process.env.CODEGEN_TOKEN
  ? { [authHeaderName]: `Bearer ${process.env.CODEGEN_TOKEN}` }
  : {};

let extraHeaders = {};
if (process.env.CODEGEN_HEADERS_JSON) {
  try {
    extraHeaders = JSON.parse(process.env.CODEGEN_HEADERS_JSON);
  } catch (e) {
    console.warn("Invalid CODEGEN_HEADERS_JSON. Must be valid JSON string.");
  }
}

const headers = {
  Accept: "application/json",
  ...baseAuthHeader,
  ...extraHeaders,
};

module.exports = {
  schema:
    Object.keys(baseAuthHeader).length || Object.keys(extraHeaders).length
      ? { [GRAPHQL_URL]: { headers } }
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
