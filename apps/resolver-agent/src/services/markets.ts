import type { OutcomeRef } from "./parseSource";

export type MarketSnapshot = {
  vmId: string;
  state: string;
  title: string;
  outcomes: OutcomeRef[];
  resultSources: { title: string; url: string }[];
};

const MARKET_QUERY = `
query ResolverMarket($id: ID!) {
  virtualMarket(id: $id) {
    id
    state
    title
    outcomes {
      index
      title
    }
    resultSources {
      title
      url
    }
  }
}
`;

function candidateMarketIds(vmId: string): string[] {
  const raw = vmId.trim();
  const ids = new Set<string>([raw]);
  try {
    const asBig = BigInt(raw);
    const hex = `0x${asBig.toString(16)}`;
    ids.add(hex);
    ids.add(`0x${asBig.toString(16).padStart(64, "0")}`);
  } catch {
    // not an integer id
  }
  if (raw.startsWith("0x") || raw.startsWith("0X")) {
    const bare = raw.slice(2).toLowerCase();
    ids.add(`0x${bare}`);
    ids.add(`0x${bare.padStart(64, "0")}`);
  }
  return [...ids];
}

export async function fetchMarket(
  graphqlUrl: string,
  vmId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<MarketSnapshot> {
  let lastError: Error | undefined;
  for (const id of candidateMarketIds(vmId)) {
    const res = await fetchImpl(graphqlUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        query: MARKET_QUERY,
        variables: { id },
      }),
    });
    if (!res.ok) {
      lastError = new Error(`Subgraph HTTP ${res.status}`);
      continue;
    }
    const json = (await res.json()) as {
      data?: {
        virtualMarket?: {
          id: string;
          state: string;
          title: string;
          outcomes: { index: number; title: string }[];
          resultSources: { title: string; url: string }[];
        } | null;
      };
      errors?: { message: string }[];
    };
    if (json.errors?.length) {
      lastError = new Error(`Subgraph error: ${json.errors.map((e) => e.message).join("; ")}`);
      continue;
    }
    const vm = json.data?.virtualMarket;
    if (!vm) {
      continue;
    }
    return {
      vmId: vm.id,
      state: vm.state,
      title: vm.title,
      outcomes: [...vm.outcomes]
        .sort((a, b) => a.index - b.index)
        .map((o) => ({ index: o.index, title: o.title })),
      resultSources: vm.resultSources ?? [],
    };
  }
  throw lastError ?? new Error(`Virtual market ${vmId} not found in subgraph`);
}
