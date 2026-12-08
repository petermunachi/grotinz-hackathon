import { useAppSelector } from "redux/store";

import BetBy from "../shared/BetBy";
import BetStateSteps from "../shared/BetStateSteps";
import * as SC from "../shared/StyledComponents";

const AdminMayFinalizeUnsetResultHeader = () => {
  const reason = useAppSelector((state) => state.betPageReducer?.betState?.reason);

  return (
    <>
      <SC.Header>
        <BetBy isEnded showStartingPot />
      </SC.Header>
      <SC.HeaderTitle>
        <BetStateSteps currentStep={2} resultInputFailed />
        <SC.Title>{reason}</SC.Title>
      </SC.HeaderTitle>
    </>
  );
};

export default AdminMayFinalizeUnsetResultHeader;
