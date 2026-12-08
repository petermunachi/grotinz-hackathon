import Pool from "../Pool";
import ResultsDate from "../ResultsDate";

const BetDescriptionMobile = () => {
  return (
    <footer className="mt-8 flex justify-between gap-5 border-t border-solid border-brightGray pt-4">
      <Pool />
      <ResultsDate />
    </footer>
  );
};

export default BetDescriptionMobile;
