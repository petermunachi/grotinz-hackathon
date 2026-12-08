import { useAppSelector } from "redux/store";

import BetBy from "../shared/BetBy";
import * as SC from "../shared/StyledComponents";
import TimeRemaining from "../shared/TimeRemaining";

const ActiveBetHeader = () => {
  const tClose = useAppSelector((state) => state.betPageReducer.virtualMarket?.tClose);

  return (
    <SC.Header>
      <BetBy />
      <TimeRemaining endTime={Number(tClose)} />
    </SC.Header>
  );
};

export default ActiveBetHeader;
