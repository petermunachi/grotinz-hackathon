import { useAppSelector } from "redux/store";

import BetBy from "../shared/BetBy";
import * as SC from "../shared/StyledComponents";

const NeverResolvableBetHeader = () => {
  const reason = useAppSelector((state) => state.betPageReducer.betState?.reason);

  return (
    <>
      <SC.Header>
        <BetBy isEnded />
      </SC.Header>
      <SC.HeaderTitle>
        <SC.Title>{reason}</SC.Title>
      </SC.HeaderTitle>
    </>
  );
};

export default NeverResolvableBetHeader;
