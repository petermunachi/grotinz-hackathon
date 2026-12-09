export class BadgeCheckError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BadgeCheckError";
  }
}

export type BadgeCheckResult = { status: string; badge: string };

function pickLinkedAddress(body: Record<string, unknown>): string | undefined {
  const candidates = [
    body.eth_address,
    body.ethAddress,
    body.resolver_eth_address,
    (body.external_reference as { key?: { namespace?: string } } | undefined)?.key
      ?.namespace,
  ];
  for (const c of candidates) {
    if (typeof c === "string" && c.startsWith("0x")) return c;
  }
  // Some registry payloads nest under agent / owner fields — if a string field
  // looks like 0x… address, prefer explicit keys above only.
  return undefined;
}

export async function assertBadgeActive(opts: {
  badge: string;
  resolverEthAddress: string;
  registryBaseUrl: string;
  network: string;
  fetchImpl?: typeof fetch;
}): Promise<BadgeCheckResult> {
  const badge = opts.badge.trim();
  if (!badge) throw new BadgeCheckError("AGENT_BADGE is not configured");

  const base = opts.registryBaseUrl.replace(/\/$/, "");
  const url = `${base}/v1/check-badge/${encodeURIComponent(badge)}?network=${encodeURIComponent(opts.network)}`;
  const fetchImpl = opts.fetchImpl ?? fetch;
  const res = await fetchImpl(url);
  if (!res.ok) {
    throw new BadgeCheckError(`Badge check HTTP ${res.status}`);
  }
  const body = (await res.json()) as Record<string, unknown>;
  if (body.badge_valid === false) {
    throw new BadgeCheckError("Badge is not valid (badge_valid is false)");
  }

  const onChain = body.on_chain;
  const onChainStatus =
    onChain && typeof onChain === "object"
      ? (onChain as Record<string, unknown>).status
      : undefined;
  const topStatus = body.status ?? body.agent_status;
  const active =
    onChainStatus === "Active" || body.status === "Active" || body.agent_status === "Active";
  if (!active) {
    const reported =
      (typeof onChainStatus === "string" && onChainStatus) ||
      (typeof topStatus === "string" && topStatus) ||
      "";
    throw new BadgeCheckError(`Badge status is "${reported || "unknown"}", expected Active`);
  }

  const linked = pickLinkedAddress(body);
  const expected = opts.resolverEthAddress.trim();
  if (linked && expected && linked.toLowerCase() !== expected.toLowerCase()) {
    throw new BadgeCheckError(
      `Badge linked address ${linked} does not match RESOLVER_ETH_ADDRESS`,
    );
  }

  return { status: "Active", badge };
}