export class MarketStateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MarketStateError";
  }
}

export type ChallengedMarket = {
  vmId: string;
  state: string;
  title: string;
  challengeEvidenceHash: string | null;
  outcomes: { index: number; title: string }[];
};

const MARKET_QUERY = `
query CheckerMarket($id: ID!) {
  virtualMarket(id: $id) {
    id
    state
    title
    challengeEvidenceHash
    outcomes {
      index
      title
    }
  }
}
`;

function candidateMarketIds(vmId: string): string[] {
  const raw = vmId.trim();
  const ids = new Set<string>([raw]);
  try {
    const asBig = BigInt(raw);
    ids.add(asBig.toString());
    ids.add(`0x${asBig.toString(16)}`);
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

export async function fetchChallengedMarket(
  graphqlUrl: string,
  vmId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<ChallengedMarket> {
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
      lastError = new MarketStateError(`Subgraph HTTP ${res.status}`);
      continue;
    }
    const json = (await res.json()) as {
      data?: {
        virtualMarket?: {
          id: string;
          state: string;
          title: string;
          challengeEvidenceHash?: string | null;
          outcomes?: { index: number; title: string }[];
        } | null;
      };
      errors?: { message: string }[];
    };
    if (json.errors?.length) {
      lastError = new MarketStateError(
        `Subgraph error: ${json.errors.map((e) => e.message).join("; ")}`,
      );
      continue;
    }
    const vm = json.data?.virtualMarket;
    if (!vm) continue;
    return {
      vmId: vm.id,
      state: vm.state,
      title: vm.title,
      challengeEvidenceHash:
        typeof vm.challengeEvidenceHash === "string" ? vm.challengeEvidenceHash : null,
      outcomes: [...(vm.outcomes ?? [])]
        .sort((a, b) => a.index - b.index)
        .map((o) => ({ index: o.index, title: o.title })),
    };
  }
  throw lastError ?? new MarketStateError(`Virtual market ${vmId} not found in subgraph`);
}
