import { useAppSelector } from "redux/store";

import TimeInSelectedTimeZone from "components/shared/TimeInSelectedTimeZone";

const ResultsDate = () => {
  const tResultSetMin = useAppSelector((state) => state.betPageReducer?.virtualMarket?.tResultSetMin);

  return (
    <div className="text-right">
      <h1 className="mb-3 text-right text-lg text-deepGray md:mb-1  md:text-2xl md:text-deepGray">Results</h1>
      {tResultSetMin ? (
        <p className="text-sm uppercase text-deepGray md:text-lg md:text-deepGray">
          <TimeInSelectedTimeZone time={tResultSetMin} format="DD MMM YYYY" />{" "}
          <TimeInSelectedTimeZone time={tResultSetMin} format="hh:mm A" />
        </p>
      ) : (
        ""
      )}
    </div>
  );
};

export default ResultsDate;
