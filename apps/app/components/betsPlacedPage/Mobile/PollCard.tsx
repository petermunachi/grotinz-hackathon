import React, { useMemo } from "react";
import { Trans, useLingui } from "@lingui/react/macro";
import Image from "next/image";
import { useRouter } from "next/router";
import { useAppSelector } from "redux/store";
import { handleSetBetState } from "utils/betState";
import { getKnownCategoryTitle } from "utils/categories";
import { decimalNumber, formatWithCommas, ipfsHttpUrl } from "utils/helpers";
import { BetStatusEnum, VirtualMarketPlusOptionalBetCommitmentInfoI } from "utils/types.type";

import BorderButton from "components/shared/Buttons/BorderButton";
import TimeInSelectedTimeZone from "components/shared/TimeInSelectedTimeZone";

import StatusBadge from "../StatusBadge";

interface PollRowProps {
  poll: VirtualMarketPlusOptionalBetCommitmentInfoI;
  index: number;
  isPlacedBet?: boolean;
}

const PollCard: React.FC<PollRowProps> = ({ poll, isPlacedBet = false }) => {
  const router = useRouter();
  const {t} = useLingui();

  const {
    intId,
    tResultSetMin,
    title,
    totalSupply,
    paymentToken,
  } = poll.virtualMarket;

  const { status } = useMemo(() => handleSetBetState(poll.virtualMarket), [poll.virtualMarket]);

  const categoryId = poll.virtualMarket.subcategory.category.id;

  const categoryTitle = useMemo(() => getKnownCategoryTitle(categoryId) || categoryId, [categoryId]);

  const handleRowClick = (): void => {
    router.push(`/m/${intId}`);
  };

  const handleButtonClick = (e: React.MouseEvent<HTMLButtonElement>): void => {
    e.stopPropagation();
    handleRowClick();
  };

  return (
    <tr onClick={handleRowClick} className="cursor-pointer">
      <td>
        <div className="w-full bg-white rounded-lg p-4">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-4 flex-1">
              <div className="relative h-10 w-16 mt-1">
                {poll.virtualMarket.opponents &&
                  poll.virtualMarket.opponents.slice(0, 2).map((opponent, i) => (
                    <div
                      key={i}
                      className={`absolute top-0 ${
                        i === 0 ? "left-0 z-10" : "left-6 z-20"
                      } h-10 w-10 rounded-full overflow-hidden ring-2 ring-white/95 bg-black`}
                    >
                      <Image
                        src={
                          opponent.image
                            ? opponent.image.startsWith("ipfs://")
                              ? ipfsHttpUrl(opponent.image)
                              : opponent.image
                            : "/imgs/grotinz-logo.png"
                        }
                        alt={`opponent-${i}`}
                        width={40}
                        height={40}
                        className="h-full w-full object-cover rounded-full"
                      />
                    </div>
                  ))}
              </div>
              <div className="flex-1">
                <h1 className="text-lg font-bold text-gray-900 mb-1 leading-tight">
                  {categoryTitle}
                </h1>
                <p className="text-gray-700 text-base">
                  {title}
                </p>
              </div>
            </div>
            <div className="ml-2">
                <StatusBadge status={status} />
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-lg"><Trans>Result Date</Trans></span>
              <div className="flex flex-col items-end font-light">
              <TimeInSelectedTimeZone time={tResultSetMin} format="DD MMM YYYY" />
              <TimeInSelectedTimeZone time={tResultSetMin} format="hh:mm A" className="text-[#929292]" />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <div className="flex justify-between items-center">
              <span className="text-gray-900 font-semibold text-lg"><Trans>Pool</Trans></span>
              <span className="text-gray-900 font-bold text-lg">
                {formatWithCommas(decimalNumber(totalSupply))}
                <span className="font-normal ml-1">{paymentToken.symbol}</span>
              </span>
            </div>
          </div>

          <BorderButton
            className="w-full bg-[#1E1E1E] text-white !font-semibold"
            isLoading={useAppSelector((state) => state.webAppReducer.isConfirmButtonLoading)}
            onClick={handleButtonClick}
          >
            {status !== BetStatusEnum.LIVE || isPlacedBet ? t`View Bet` : t`Place Bet`}
          </BorderButton>
        </div>
      </td>
    </tr>
  );
};

export default PollCard;
