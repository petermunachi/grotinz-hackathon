import { FiExternalLink } from "react-icons/fi";
import { shallowEqual } from "react-redux";
import assert from "assert";
import networkConfig from "config/networkConfig";
import { ResultUpdateAction } from "lib/graph";
import { useAppSelector } from "redux/store";
import { CHAINS } from "utils/chains";
import { BetStatusEnum } from "utils/types.type";

import ResolverReceiptBanner from "../ResolverReceiptBanner";
import BetBy from "../shared/BetBy";
import BetStateSteps from "../shared/BetStateSteps";
import * as SC from "../shared/StyledComponents";

const ClaimableBetHeader = () => {
  const { resolutionOrCancellationTxHash, resultUpdateAction, winningBetTitle, betStateStatus, reason } =
    useAppSelector((state) => {
      const { virtualMarket, winningBet, betState } = state.betPageReducer;
      return {
        resolutionOrCancellationTxHash: virtualMarket?.resolutionOrCancellationTxHash,
        resultUpdateAction: virtualMarket?.resultUpdateAction,
        winningBetTitle: winningBet?.title,
        betStateStatus: betState?.status,
        reason: betState?.reason,
        betState,
      };
    }, shallowEqual);

  // ToDo: Once status is represented by an enum-type,
  // this assert can be dropped.
  assert(betStateStatus === BetStatusEnum.RESOLVED || betStateStatus === BetStatusEnum.CANCELLED);

  // ToDo: Once TypeScript wrappers are generated for the specific query that we are consuming here,
  // it will be no longer necessary to make this assertion.
  assert(resolutionOrCancellationTxHash);

  const { chainName, blockExplorerUrls } = CHAINS[networkConfig.networkId];
  const txLinkText = `View transation on ${ chainName }`;
  const txLinkHref = `${ blockExplorerUrls }/tx/${ resolutionOrCancellationTxHash }`;

  return (
    <>
      <SC.Header>
        <BetBy isEnded />
        <SC.Subtitle className="!text-sm !mt-1">
          <a
            target="_blank"
            rel="noreferrer"
            href={txLinkHref}
            title={txLinkText}
            className="flex items-center gap-3 hover:underline"
          >
            Bet {betStateStatus}
            <FiExternalLink color="black" size={15} />
          </a>
        </SC.Subtitle>
      </SC.Header>
      {betStateStatus === BetStatusEnum.CANCELLED ? <SC.Title>{reason}</SC.Title> : ""}
      <SC.HeaderTitle>
        {resultUpdateAction === ResultUpdateAction.CreatorSetResult ||
          resultUpdateAction === ResultUpdateAction.ResolverSetResult ||
          resultUpdateAction === ResultUpdateAction.SomeoneConfirmedUnchallengedResult ? (
          <BetStateSteps currentStep={4} isAdminInputFalse />
        ) : null}

        {resultUpdateAction === ResultUpdateAction.AdminFinalizedChallenge ||
          resultUpdateAction === ResultUpdateAction.AdminFinalizedUnsetResult ? (
          <BetStateSteps currentStep={4} resultInputFailed isAdminInputFalse={false} />
        ) : null}

        {winningBetTitle ? <SC.Subtitle className="!mt-12 !text-base">{`The outcome is: ${ winningBetTitle }`}</SC.Subtitle> : ""}
        <ResolverReceiptBanner />
      </SC.HeaderTitle>
    </>
  );
};

export default ClaimableBetHeader;
