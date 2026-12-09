import { BigNumber as BigDecimal } from "bignumber.js";
import { useAppSelector } from "redux/store";
import { OutcomeWithColorI } from "utils/types.type";

interface PropsI {
  bet: OutcomeWithColorI | null;
  hasPercentage?: boolean;
}

const Label = ({ bet, hasPercentage }: PropsI) => {
  const virtualMarket = useAppSelector((state) => state.betPageReducer?.virtualMarket);

  let outcomePercentage = "";

  if (bet && virtualMarket && new BigDecimal(bet.totalSupply).gt(0)) {
    const startingPot = new BigDecimal(bet.virtualMarket.bonusAmount);
    let sharedStartingPot = new BigDecimal(0);

    if (startingPot.gt(0)) {
      sharedStartingPot = startingPot.dividedBy(virtualMarket.outcomes.length);
    }
    const outcomeTotalSupply = new BigDecimal(bet.totalSupply).plus(sharedStartingPot);
    const vfTotalSupply = new BigDecimal(bet.virtualMarket.totalSupply);
    const bigDecimalPercentage = outcomeTotalSupply.div(vfTotalSupply).multipliedBy(new BigDecimal(100));
    outcomePercentage = `${ bigDecimalPercentage.toFixed(2) }%`;
  }

  return (
    <div className="flex h-full w-full items-center justify-between bg-transparent transition-all">
      <div className="flex items-center gap-3 bg-transparent">
        <div className="h-3 w-3 min-w-[0.75rem] rounded-full transition-all" style={{ backgroundColor: bet?.color }} />
        <p className="overflow-hidden break-words text-base text-deepGray">{bet?.title}</p>
      </div>
      {hasPercentage && outcomePercentage ? (
        <p className="block font-bold text-deepGray md:hidden">{outcomePercentage}</p>
      ) : (
        ""
      )}
    </div>
  );
};

export default Label;
