import React, { useMemo } from "react";
import assert from "assert";
import { useRouter } from "next/router";
import { BetStateEnum, handleSetBetState } from "utils/betState";
import { getKnownCategoryTitle } from "utils/categories";
import { decimalNumber, formatWithCommas } from "utils/helpers";
import { PlacedBetStatusEnum, VirtualMarketPlusOptionalBetCommitmentInfoI } from "utils/types.type";

import TimeInSelectedTimeZone from "components/shared/TimeInSelectedTimeZone";

import StatusBadge from "./StatusBadge";

interface PollRowProps {
  poll: VirtualMarketPlusOptionalBetCommitmentInfoI;
  index: number;
}

const PlacedPollRow: React.FC<PollRowProps> = ({ poll, index }) => {
  const router = useRouter();
  const isEvenRow = index % 2 === 0;
  const rowBgClass = isEvenRow ? 'bg-white' : '';

  assert(poll.virtualMarket.subcategory);
  assert(poll.virtualMarket.subcategory.slug);
  assert(poll.virtualMarket.subcategory.category && poll.virtualMarket.subcategory.category.id);
  const categoryId = poll.virtualMarket.subcategory.category.id;
  // const subcategorySubid = poll.virtualMarket.subcategory.slug;

  // ToDo: For now we simply display the id itself as the title if the category is unknown,
  // but this could be avoided if we query exclusively for VFs with a known categoryId.
  const categoryTitle = useMemo(() => getKnownCategoryTitle(categoryId) || categoryId, [categoryId]);

  const { commitment } = poll;
  const { intId, paymentToken } = poll.virtualMarket;

  const { status, uiState } = useMemo(() => handleSetBetState(poll.virtualMarket), [poll.virtualMarket]);

  const handleRowClick = (): void => {
    router.push(`/m/${intId}`);
  };


  let displayAmount: string;
  assert(commitment, "commitment should be defined for a placed poll");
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
    displayAmount = `${formatWithCommas(decimalNumber(amountCommitted, false))} ${paymentToken.symbol} ${hideOrShowUnClaimText}`;
  } else if (amountCommitted === 0 && claimedBalance > 0) {
    displayAmount = `${formatWithCommas(decimalNumber(claimedBalance, false))} ${paymentToken.symbol} (claimed)`;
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
    <tr
      key={index}
      onClick={handleRowClick}
      className="cursor-pointer hover:bg-gray-50"
      role="link"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleRowClick();
        }
      }}
    >
      <td className={`px-6 py-4 whitespace-nowrap rounded-l-lg ${rowBgClass}`}>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-coolBlue rounded-sm mr-4" aria-hidden="true"></div>
          <div>
            <div className="text-sm font-bold">{categoryTitle}</div>
            <div className="text-sm font-light">{poll.virtualMarket.title}</div>
          </div>
        </div>
      </td>
      <td className={`px-6 py-4 whitespace-nowrap font-light ${rowBgClass}`}>
        <div className="text-sm">
          {commitment.optionSelected}
        </div>
        <div className="text-sm text-[#929292]">
          {displayAmount}
        </div>
      </td>
      <td className={`px-6 py-4 whitespace-nowrap font-light ${rowBgClass}`}>
        <div className="text-sm">
          <TimeInSelectedTimeZone time={commitment.timeOfCommitment} format="DD MMM YYYY" />
        </div>
        <div className="text-sm text-[#929292]">
          <TimeInSelectedTimeZone time={commitment.timeOfCommitment} format="hh:mm A" />
        </div>
      </td>
      <td className={`px-3 py-4 rounded-r-lg place-items-end ${rowBgClass}`}>
        <StatusBadge status={status} commitment={commitment} />
      </td>
    </tr>
  );
};

export default PlacedPollRow;
