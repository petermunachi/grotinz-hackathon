import { shallowEqual } from "react-redux";
import { ResultUpdateAction } from "lib/graph";
import { useAppSelector } from "redux/store";
import { BetStateEnum } from "utils/betState";
import { colors } from "utils/colors";
import { shortenAddress, toFixedIfNecessary } from "utils/helpers";

import BetOptionCircle from "./BetOptionCircle";
import * as S from "./StyledComponents";

interface PropsI {
  account?: string;
}

const BetSummaryTFoot = ({ account }: PropsI) => {
  const { winningOutcome, ownerId, outcomes, challengerId, resultUpdateAction, uiState } = useAppSelector(
    (state) => {
      const { virtualMarket, uiState } = state.betPageReducer;
      const { winningOutcome, owner, totalSupply, outcomes, challenger, resultUpdateAction } = virtualMarket || {};
      return {
        winningOutcome,
        ownerId: owner?.id,
        totalSupply,
        outcomes,
        challengerId: challenger?.id,
        resultUpdateAction,
        uiState,
      };
    },
    shallowEqual
  );

  let renderRow = <></>;

  if (typeof winningOutcome?.index === "number" && winningOutcome?.index >= 0) {
    const color = colors[winningOutcome.index];

    let renderColumns = <></>;

    if (uiState === BetStateEnum.Active_Closed_ResolvableNow_ResultChallenged && challengerId) {
      renderColumns = (
        <>
          <td className="!text-xs md:!text-sm">{shortenAddress(challengerId)}</td>
          <td className="flex items-center gap-2">
            <p>Challenge:</p>
            <BetOptionCircle title={winningOutcome.title} color={color} />
          </td>
        </>
      );
    } else if (
      uiState === BetStateEnum.Claimable &&
      (resultUpdateAction === ResultUpdateAction.AdminFinalizedChallenge ||
        resultUpdateAction === ResultUpdateAction.AdminFinalizedUnsetResult)
    ) {
      renderColumns = (
        <>
          <td>Admin</td>
          <td className="flex items-center gap-2">
            <p>Result:</p>
            <BetOptionCircle title={winningOutcome.title} color={color} />
          </td>
        </>
      );
    } else {
      renderColumns = (
        <>
          <td className="!text-xs md:!text-sm">{ownerId ? shortenAddress(ownerId) : ""}</td>
          <td className="flex items-center gap-2">
            <p>Result:</p>
            <BetOptionCircle title={winningOutcome.title} color={color} />
          </td>
        </>
      );
    }
    renderRow = (
      <S.Tr>
        {renderColumns}
        <td></td>
        <td></td>
        <td></td>
      </S.Tr>
    );
  }

  const getTotalCommitments = () => {
    let total = 0;

    outcomes?.filter((outcome) => outcome.userOutcomes.length > 0)
      .flatMap((outcome) => outcome.userOutcomes)
      .filter((userOutcome) => {
        if (account) return userOutcome.user.id === account.toLowerCase();
        else return userOutcome;
      })
      .forEach((userOutcome) => {
        total += Number(userOutcome.totalBalancePlusTotalClaimedBalance);
      });

    return total;
  };

  return (
    <tfoot className="block max-h-[19rem] w-full overflow-auto border-t border-solid border-white/20">
      {outcomes?.length && outcomes?.length > 0 ? (
        <S.Tr>
          <td className="font-bold uppercase">TOTAL</td>
          <td></td>
          <td>{getTotalCommitments() !== 0 ? toFixedIfNecessary(getTotalCommitments()) : '0'}</td>
          <td></td>
          {uiState === BetStateEnum.Claimable ? <th></th> : null}
        </S.Tr>
      ) : (
        ""
      )}
      {renderRow}
    </tfoot>
  );
};

export default BetSummaryTFoot;
