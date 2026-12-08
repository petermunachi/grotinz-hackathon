import { useMemo } from "react";
import { shallowEqual } from "react-redux";
import { BigNumber as BigDecimal } from "bignumber.js";
import useResponsive from "hooks/useResponsive";
import { useAppSelector } from "redux/store";
import { toFixedIfNecessary } from "utils/helpers";

import InfoModal from "components/shared/Modals/InfoModal";

import Host from "./Host";

const Pool = () => {
  const { isMobile } = useResponsive();
  const {
    creationFeeRate,
    totalSupply = "0",
    paymentTokenSymbol,
  } = useAppSelector((state) => {
    const { creationFeeRate, totalSupply, paymentToken } = state.betPageReducer?.virtualMarket || {};
    return { creationFeeRate, totalSupply, paymentTokenSymbol: paymentToken?.symbol };
  }, shallowEqual);

  const rake = useMemo(() => {
    if (creationFeeRate) {
      const rake = new BigDecimal(creationFeeRate).multipliedBy(100);
      return rake?.toNumber().toFixed(2);
    } else return "";
  }, [creationFeeRate]);

  return (
    <div>
      <h1 className="mb-3 flex gap-2 text-lg text-deepGray md:mb-0 md:block md:text-2xl md:text-deepGray">
        Pool
        {isMobile && rake ? (
          <InfoModal
            text={`${rake}% is the hosting fee charged on this prediction market by the market owner.`}
            iconSize={16}
            modalClassName="!w-80"
          />
        ) : (
          ""
        )}
      </h1>
      <div className="flex items-center justify-start gap-3 md:flex-col md:items-end md:justify-center md:gap-1">
        <p className="flex gap-1 text-base uppercase text-deepGray md:text-xl">
          {totalSupply ? toFixedIfNecessary(totalSupply) : ""} <span className="text-green">{paymentTokenSymbol}</span>
        </p>
        {!isMobile && rake ? <Host /> : ""}
      </div>
    </div>
  );
};

export default Pool;
