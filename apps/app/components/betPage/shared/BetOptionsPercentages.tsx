import { useAppSelector } from "redux/store";
import { getBetOptionPercentage } from "utils/helpers";
import { OutcomeWithColorI } from "utils/types.type";

interface PropsI {
  betOption: OutcomeWithColorI;
}

const BetOptionsPercentagesLabel = ({ betOption }: PropsI) => {
  const virtualMarket = useAppSelector((state) => state.betPageReducer?.virtualMarket);

  const outcomePercentage = betOption && virtualMarket && getBetOptionPercentage(betOption, virtualMarket);

  return (
    <li
      className="flex cursor-default items-center justify-between gap-2 rounded-md border border-white/10 bg-quaternary
                 px-4 py-3 transition hover:brightness-110"
    >
      <div className="flex items-center gap-3 overflow-hidden bg-transparent">
        <div className="h-2 w-2 min-w-[0.5rem] rounded-full" style={{ backgroundColor: betOption?.color }} />
        <p className="overflow-hidden text-ellipsis whitespace-nowrap text-xs text-deepGray">{betOption?.title}</p>
      </div>
      <p className="text-xs text-deepGray">{outcomePercentage}</p>
    </li>
  );
};

const BetOptionsPercentages = () => {
  const betData = useAppSelector((state) => state.betPageReducer?.betData);

  return (
    <section className="mt-6">
      <ol className="grid auto-rows-auto grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-3">
        {betData?.map((option) => (
          <BetOptionsPercentages.Label key={option.id} betOption={option} />
        ))}
      </ol>
    </section>
  );
};
BetOptionsPercentages.Label = BetOptionsPercentagesLabel;

export default BetOptionsPercentages;
