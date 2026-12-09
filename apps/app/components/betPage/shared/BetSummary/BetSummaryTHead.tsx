import { shallowEqual } from "react-redux";
import { Trans } from "@lingui/react/macro";
import { useAppSelector } from "redux/store";
import { BetStateEnum } from "utils/betState";

import * as S from "./StyledComponents";

const BetSummaryTHead = () => {
  const { uiState } = useAppSelector((state: any) => {
    const { uiState } = state.betPageReducer;
    return { uiState };
  }, shallowEqual);

  return (
    <thead className="block border-b border-solid border-white/20 text-left">
      <S.Tr>
        <th><Trans>Timestamp</Trans></th>
        <th><Trans>Option</Trans></th>
        <th><Trans>Bet</Trans></th>
        <th><Trans>Booster</Trans></th>
        {uiState !== BetStateEnum.Active_Open && uiState !== BetStateEnum.Claimable ? <th>
          <Trans>Potential return</Trans>
        </th> : ""}
        {uiState === BetStateEnum.Claimable ? <th>
          <Trans>Actual return</Trans>
        </th> : ""}
      </S.Tr>
    </thead>
  );
};

export default BetSummaryTHead;
