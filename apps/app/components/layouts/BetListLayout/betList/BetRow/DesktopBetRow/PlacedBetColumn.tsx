import assert from "assert";
import { BetStateEnum } from "utils/betState";
import { decimalNumber } from "utils/helpers";
import { BetCommitmentInfo, PlacedBetStatusEnum } from "utils/types.type";

import * as S from "./StyledComponents";

interface PropsI {
  commitment: BetCommitmentInfo;
  uiState: BetStateEnum;
  paymentTokenSymbol: string;
}

const PlacedBetColumn = ({ commitment, uiState, paymentTokenSymbol }: PropsI) => {
  let displayAmount: string;
  assert(commitment.amountCommitted !== undefined, "betsList.amountCommitted !== undefined");
  assert(commitment.claimedBalance !== undefined, "betsList.claimedBalance !== undefined");
  assert(commitment.commitmentOutcome !== undefined, "Since isBetsPlaced is true, commitmentOutcome should be defined");

  const amountCommitted = Number(commitment.amountCommitted);
  const claimedBalance = Number(commitment.claimedBalance);

  if (amountCommitted > 0 && claimedBalance === 0) {
    const hideOrShowUnClaimText =
      commitment.commitmentOutcome !== PlacedBetStatusEnum.LOST && uiState === BetStateEnum.Claimable
        ? "(Unclaimed)"
        : "";
    displayAmount = `${ decimalNumber(amountCommitted, false) } ${ paymentTokenSymbol } ${ hideOrShowUnClaimText }`;
  } else if (amountCommitted === 0 && claimedBalance > 0) {
    displayAmount = `${ decimalNumber(claimedBalance, false) } ${ paymentTokenSymbol } (claimed)`;
  } else if (amountCommitted === 0 && claimedBalance === 0) {
    // If both values are 0, then this entry should not be appearing in placed-bets list
    assert(false, "amountCommitted === 0 && claimedBalance === 0");
  } else {
    // If user has 10$ commitment-balance on a specific ERC-1155 token-id,
    // contract only allows user to withdraw entire 10$ balance.
    // User cannot make partial withdrawal of e.g. 5$.
    // Also, once VF is in one of the Claimable_* states, contract does not allow
    // ERC-1155 balances to be transferred.
    // Therefore, it should never be possible to have both amountCommitted && claimedBalance
    // that are non-zero.
    assert(false, "amountCommitted > 0 && claimedBalance > 0");
  }
  return (
    <>
      <S.Title>{commitment.optionSelected}</S.Title>
      <S.SubTitle>{displayAmount}</S.SubTitle>
    </>
  );
};

export default PlacedBetColumn;
