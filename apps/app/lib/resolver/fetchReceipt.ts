import type { ResolverReceipt } from "./types";

function candidateVmIds(vmId: string): string[] {
  const ids = new Set<string>([vmId]);
  try {
    const asBig = BigInt(vmId);
    ids.add(asBig.toString());
    ids.add(`0x${asBig.toString(16)}`);
  } catch {
    // ignore
  }
  return [...ids];
}

export async function fetchResolverReceipt(
  resolverAgentUrl: string,
  vmId: string,
): Promise<ResolverReceipt | null> {
  const base = resolverAgentUrl.replace(/\/$/, "");
  if (!base || !vmId) return null;
  for (const id of candidateVmIds(vmId)) {
    try {
      const res = await fetch(`${base}/v1/receipts/${encodeURIComponent(id)}`);
      if (res.status === 404) continue;
      if (!res.ok) continue;
      return (await res.json()) as ResolverReceipt;
    } catch {
      // try next id shape
    }
  }
  return null;
}
