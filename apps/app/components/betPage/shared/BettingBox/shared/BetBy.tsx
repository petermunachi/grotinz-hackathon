import { useLingui } from "@lingui/react/macro";
import { useAppSelector } from "redux/store";

import TimeInSelectedTimeZone from "components/shared/TimeInSelectedTimeZone";

import StartingPot from "../../StartingPot";

interface PropsI {
  isEnded?: boolean;
  showStartingPot?: boolean;
}

const BetBy = ({ isEnded, showStartingPot = false }: PropsI) => {
  const tClose = useAppSelector((state) => state.betPageReducer.virtualMarket?.tClose);
  const {t} = useLingui();

  return (
    <div className="text-deepGray">
      <h4 className="mb-3 text-base md:text-lg">{isEnded ? t`Betting ended` : t`Bet by`}</h4>
      <p className="text-sm uppercase opacity-60">
        {tClose ? (
          <>
            <TimeInSelectedTimeZone time={tClose} format="DD MMM YYYY" />{" "}
            <TimeInSelectedTimeZone time={tClose} format="hh:mm A" />
          </>
        ) : (
          ""
        )}
        {showStartingPot && <StartingPot />}
      </p>
    </div>
  );
};

export default BetBy;
