import BetBy from "../shared/BetBy";
import BetStateSteps from "../shared/BetStateSteps";
import * as SC from "../shared/StyledComponents";

const ConfirmUnchallengedResultHeader = () => {
  return (
    <>
      <SC.Header>
        <BetBy isEnded />
        <SC.Subtitle>Bet Resolved</SC.Subtitle>
      </SC.Header>
      <SC.HeaderTitle>
        <BetStateSteps currentStep={4} isAdminInputFalse />
        <SC.Title>Let&apos;s see if you are a winner</SC.Title>
      </SC.HeaderTitle>
    </>
  );
};

export default ConfirmUnchallengedResultHeader;
