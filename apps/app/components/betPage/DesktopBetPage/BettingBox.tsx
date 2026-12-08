import BettingBox from "components/betPage/shared/BettingBox";
import * as SC from "components/betPage/shared/StyledComponents";

const BetPage = () => {
  return (
    <SC.BoxWrapper>
      <div className="h-fit text-deepGray">
        <BettingBox />
      </div>
    </SC.BoxWrapper>
  );
};

export default BetPage;
