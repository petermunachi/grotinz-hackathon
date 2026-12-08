import { useEffect, useState } from "react";
import { fetchChallengeEvidenceReceipt } from "lib/challenge/anchorEvidence";
import { shallowEqual } from "react-redux";
import { useAppSelector } from "redux/store";

import BetBy from "./shared/BetBy";
import BetStateSteps from "./shared/BetStateSteps";
import * as SC from "./shared/StyledComponents";

const ResultChallengedBet = () => {
  const { reason, evidenceVmId, voteCount } = useAppSelector((state) => {
    const { virtualMarket, betState } = state.betPageReducer;
    const votes = virtualMarket?.challengeVotes;
    return {
      reason: betState?.reason,
      evidenceVmId: virtualMarket?.intId ?? virtualMarket?.id,
      voteCount: Array.isArray(votes) ? votes.length : null,
    };
  }, shallowEqual);
  const [explorerUrl, setExplorerUrl] = useState<string | null>(null);

  useEffect(() => {
    const vmId = evidenceVmId ? String(evidenceVmId) : "";
    if (!vmId) return;
    let cancelled = false;
    fetchChallengeEvidenceReceipt(vmId).then((receipt) => {
      if (!cancelled) setExplorerUrl(receipt?.concordiumExplorerUrl || null);
    });
    return () => {
      cancelled = true;
    };
  }, [evidenceVmId]);

  return (
    <>
      <SC.Header>
        <BetBy isEnded />
      </SC.Header>
      <SC.HeaderTitle>
        <BetStateSteps currentStep={4} />
        <SC.Title>{reason}</SC.Title>
        <div className="mt-3 text-center text-sm text-deepGray">
          {voteCount !== null ? <p>Checker votes: {voteCount} / 3</p> : null}
          {explorerUrl ? (
            <p className="mt-1">
              <a className="underline" href={explorerUrl} target="_blank" rel="noreferrer">
                Challenger evidence on Concordium
              </a>
            </p>
          ) : null}
        </div>
      </SC.HeaderTitle>
    </>
  );
};

export default ResultChallengedBet;
