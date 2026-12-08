import { useAppSelector } from "redux/store";
import { getBetOptionPercentage } from "utils/helpers";
import { OutcomeWithColorI } from "utils/types.type";

interface PropsI {
  betOption: OutcomeWithColorI | null;
  hasPercentage?: boolean;
}

const BetOptionLabel = ({ betOption, hasPercentage = false }: PropsI) => {
  const virtualMarket = useAppSelector((state) => state.betPageReducer?.virtualMarket);

  const outcomePercentage = betOption && virtualMarket && getBetOptionPercentage(betOption, virtualMarket);

  return (
    <div className="flex h-full w-full items-center justify-between bg-transparent transition-all">
      <div className="flex items-center gap-3 bg-transparent">
        <div
          className="h-3 w-3 min-w-[0.75rem] rounded-full transition-all"
          style={{ backgroundColor: betOption?.color }}
        />
        <p className="overflow-hidden break-words text-base text-white">{betOption?.title}</p>
      </div>
      {hasPercentage && outcomePercentage ? <p className="block font-bold text-white">{outcomePercentage}</p> : ""}
    </div>
  );
};

export default BetOptionLabel;
