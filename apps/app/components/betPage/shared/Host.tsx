import { useMemo } from "react";
import { BigNumber as BigDecimal } from "bignumber.js";
import { useAppSelector } from "redux/store";

import InfoModal from "components/shared/Modals/InfoModal";

const Host = () => {
  const creationFeeRate = useAppSelector((state) => state.betPageReducer.virtualMarket?.creationFeeRate);

  const rake = useMemo(() => {
    if (creationFeeRate) {
      const rake = new BigDecimal(creationFeeRate).multipliedBy(100);
      return rake?.toNumber().toFixed(2);
    } else return "";
  }, [creationFeeRate]);

  return (
    <div className="flex items-center justify-end gap-1">
      <p className="text-sm uppercase text-deepGray">{rake}% Host</p>
      <InfoModal
        text="This is the hosting fee charged on this prediction market by the market owner."
        iconSize={16}
        placement="left"
        hasPortal
      />
    </div>
  );
};

export default Host;
