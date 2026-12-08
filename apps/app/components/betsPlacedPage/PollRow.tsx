import React, { useMemo } from "react";
import { useLingui } from "@lingui/react/macro";
import assert from "assert";
import Image from "next/image";
import { useRouter } from "next/router";
import { handleSetBetState } from "utils/betState";
import { getKnownCategoryTitle } from "utils/categories";
import { decimalNumber, formatWithCommas, ipfsHttpUrl } from "utils/helpers";
import { VirtualMarketPlusOptionalBetCommitmentInfoI } from "utils/types.type";

import TimeInSelectedTimeZone from "components/shared/TimeInSelectedTimeZone";

import StatusBadge from "./StatusBadge";

interface PollRowProps {
  poll: VirtualMarketPlusOptionalBetCommitmentInfoI;
  index: number;
}

const PollRow: React.FC<PollRowProps> = ({ poll, index }) => {
  const router = useRouter();
  const isEvenRow = index % 2 === 0;
  const rowBgClass = isEvenRow ? 'bg-white' : '';
  const { t } = useLingui();

  assert(poll.virtualMarket.subcategory);
  assert(poll.virtualMarket.subcategory.slug);
  assert(poll.virtualMarket.subcategory.category && poll.virtualMarket.subcategory.category.id);
  const categoryId = poll.virtualMarket.subcategory.category.id;
  // const subcategorySubid = poll.virtualMarket.subcategory.slug;

  const categoryTranslationMap: Record<string, string> = {
    Sports: t`Sports`,
    Politics: t`Politics`,
    "Crypto projects": t`Crypto projects`,
    "Real Estate": t`Real Estate`,
    Other: t`Other`,
  };

  // ToDo: For now we simply display the id itself as the title if the category is unknown,
  // but this could be avoided if we query exclusively for VFs with a known categoryId.
  const rawCategoryTitle = useMemo(() => getKnownCategoryTitle(categoryId) || categoryId, [categoryId]);
  const categoryTitle = categoryTranslationMap[rawCategoryTitle] || rawCategoryTitle;

  const { intId, tResultSetMin } = poll.virtualMarket;

  const { status } = useMemo(() => handleSetBetState(poll.virtualMarket), [poll.virtualMarket]);

  const handleRowClick = (): void => {
    router.push(`/m/${intId}`);
  };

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
          <div className="relative h-10 w-16 mr-4">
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
          <div>
            <div className="text-sm font-bold">{categoryTitle}</div>
            <div className="text-sm font-light">{poll.virtualMarket.title}</div>
          </div>
        </div>
      </td>
      <td className={`px-6 py-4 whitespace-nowrap font-light ${rowBgClass}`}>
        <div className="text-sm">
          <TimeInSelectedTimeZone time={tResultSetMin} format="DD MMM YYYY" />
        </div>
        <div className="text-sm text-[#929292]">
          <TimeInSelectedTimeZone time={tResultSetMin} format="hh:mm A" />
        </div>
      </td>
      <td className={`px-6 py-4 whitespace-nowrap text-sm ${rowBgClass}`}>
        <span className="font-extrabold">
          {formatWithCommas(decimalNumber(Number(poll.virtualMarket.totalSupply)))}
        </span> {" "}
        {poll.virtualMarket.paymentToken.symbol}
      </td>
      <td className={`px-3 py-4 rounded-r-lg place-items-end ${rowBgClass}`}>
        <StatusBadge status={status} />
      </td>
    </tr>
  );
};

export default PollRow;
