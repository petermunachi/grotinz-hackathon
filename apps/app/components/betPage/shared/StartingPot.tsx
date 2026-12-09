import { useMemo } from "react";
import { shallowEqual } from "react-redux";
import { BigNumber as BigDecimal } from "bignumber.js";
import { useAppSelector } from "redux/store";

const StartingPot = () => {
  const { bonusAmount, paymentTokenSymbol } = useAppSelector((state) => {
    const vf = state.betPageReducer.virtualMarket;
    return { bonusAmount: vf?.bonusAmount, paymentTokenSymbol: vf?.paymentToken.symbol };
  }, shallowEqual);

  const startingPot = useMemo(() => {
    if (bonusAmount) {
      return new BigDecimal(bonusAmount);
    } else return "";
  }, [bonusAmount]);

  if (startingPot && startingPot?.isGreaterThan(new BigDecimal(0))) {
    return (
      <p className="text-sm uppercase text-black pt-1">
        Starting Pot {"  "}
          <span className="font-bold">
            {startingPot.toFixed(2)} {paymentTokenSymbol}
          </span>
      </p>
    );
  } else return <></>;
};

export default StartingPot;
