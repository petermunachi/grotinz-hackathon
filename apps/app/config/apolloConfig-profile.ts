import { ApolloClient, createHttpLink, InMemoryCache } from "@apollo/client";

export const PROFILE_SUBGRAPH_ENDPOINT =
  process.env.NEXT_PUBLIC_PROFILE_SUBGRAPH_ENDPOINT || "";

export const isProfileSubgraphConfigured = PROFILE_SUBGRAPH_ENDPOINT.length > 0;

// When unset, avoid Apollo's default relative `/graphql` (404 on the Next app).
const httpLink = createHttpLink({
  uri: isProfileSubgraphConfigured
    ? PROFILE_SUBGRAPH_ENDPOINT
    : "http://127.0.0.1:9/profile-subgraph-not-configured",
});

const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
  defaultOptions: {
    query: {
      errorPolicy: "ignore",
      fetchPolicy: isProfileSubgraphConfigured ? "cache-first" : "cache-only",
    },
  },
});

export default client;
