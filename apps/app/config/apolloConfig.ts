import { ApolloClient, createHttpLink, InMemoryCache } from "@apollo/client";

import networkConfig from "./networkConfig";

const httpLink = createHttpLink({ uri: networkConfig.subgraphEndpoint });

const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});

export default client;
