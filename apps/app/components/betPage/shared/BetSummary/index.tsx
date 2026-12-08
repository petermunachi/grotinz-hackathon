import BetSummaryTBody from "./BetSummaryTBody";
import BetSummaryTFoot from "./BetSummaryTFoot";
import BetSummaryTHead from "./BetSummaryTHead";

interface PropsI {
  title: string;
  account?: string;
}

const BetSummary = ({ title, account }: PropsI) => {
  return (
    <section className="relative my-5 w-full overflow-x-auto md:first-letter:mt-0">
      <h3 className="font-semibold text-deepGray text-base mb-3">{title}</h3>
      <table
        className="relative inline-block w-full min-w-[37.5rem]
       border-collapse border-spacing-0 overflow-hidden rounded-md border border-solid border-darkGray !bg-quaternary"
      >
        <BetSummary.THead />
        <BetSummary.TBody account={account} />
        <BetSummary.TFoot account={account} />
      </table>
    </section>
  );
};

BetSummary.THead = BetSummaryTHead;
BetSummary.TBody = BetSummaryTBody;
BetSummary.TFoot = BetSummaryTFoot;

export default BetSummary;
