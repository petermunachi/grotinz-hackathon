import { shallowEqual } from "react-redux";
import { useResolverReceipt } from "hooks/useResolverReceipt";
import { ResultUpdateAction } from "lib/graph";
import { useAppSelector } from "redux/store";

const BADGE_CHECK_BASE = "https://agent-registry-mcp.concordium.com/v1/check-badge";

/**
 * Thin hackathon surface: shows Agent Registry badge + Concordium evidence
 * when the resolver agent has a receipt, or when subgraph says ResolverSetResult.
 */
const ResolverReceiptBanner = () => {
  const { vmId, resultUpdateAction } = useAppSelector((state) => {
    const vm = state.betPageReducer.virtualMarket;
    return {
      vmId: vm?.intId ?? vm?.id,
      resultUpdateAction: vm?.resultUpdateAction,
    };
  }, shallowEqual);

  const { receipt } = useResolverReceipt(vmId ? String(vmId) : null);
  const envBadge = process.env.NEXT_PUBLIC_AGENT_BADGE ?? "";
  const badge = receipt?.agentBadge || envBadge;
  const isResolverAction = resultUpdateAction === ResultUpdateAction.ResolverSetResult;
  if (!receipt && !(isResolverAction && badge)) return null;

  return (
    <div className="mt-4 rounded-lg border border-gray-200 bg-white/80 px-4 py-3 text-left text-sm text-deepGray">
      <p className="font-semibold text-black">Resolved by Grotinz Resolver</p>
      {badge ? (
        <p className="mt-1">
          Badge:{" "}
          <a
            className="underline"
            href={`${BADGE_CHECK_BASE}/${encodeURIComponent(badge)}`}
            target="_blank"
            rel="noreferrer"
          >
            {badge}
          </a>
        </p>
      ) : null}
      {receipt?.rationale ? (
        <p className="mt-1">Reason: {receipt.rationale}</p>
      ) : null}
      {receipt?.evidenceHash ? (
        <p className="mt-1 break-all">
          Evidence hash: <code>{receipt.evidenceHash}</code>
        </p>
      ) : null}
      {receipt?.concordiumExplorerUrl ? (
        <p className="mt-1">
          Concordium evidence:{" "}
          <a className="underline" href={receipt.concordiumExplorerUrl} target="_blank" rel="noreferrer">
            CCDExplorer
          </a>
        </p>
      ) : null}
    </div>
  );
};

export default ResolverReceiptBanner;
