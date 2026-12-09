import useAddFilterQueriesToURL from "hooks/useAddFilterQueriesToURL";
import { BetStatusEnum, BetStatusI, ShownFilteredBetStatusesEnum } from "utils/types.type";

import Checkbox from "components/shared/CheckBox";
import { IndexableI } from "components/shared/Types.type";

interface PropsI {
  type: BetStatusEnum | "completed";
  text: string;
  handleFilterBetStatuses: (status: BetStatusEnum[]) => void;
  betStatus: BetStatusI;
  setBetStatus: React.Dispatch<React.SetStateAction<BetStatusI>>;
}

const BetStatusListItem = ({
  type,
  text,
  betStatus,
  setBetStatus,
  handleFilterBetStatuses
}: PropsI) => {
  const changeFilterQueriesToURL = useAddFilterQueriesToURL();

  const handleOnClick = () => {
    let newFilteredBetStatuses = { ...betStatus };
    if (type === "completed") {
      newFilteredBetStatuses = {
        ...betStatus,
        resolved: !betStatus.resolved,
        unresolved: !betStatus.unresolved,
        cancelled: !betStatus.cancelled
      };
    } else {
      newFilteredBetStatuses = { ...betStatus, [type]: !(betStatus as IndexableI)[type] };
    }
    setBetStatus(newFilteredBetStatuses);

    const shownFilteredBetStatuses = {
      [ShownFilteredBetStatusesEnum.LIVE]: newFilteredBetStatuses.live,
      [ShownFilteredBetStatusesEnum.AWAITING_RESULT]: newFilteredBetStatuses.awaitingResult,
      [ShownFilteredBetStatusesEnum.CHALLENGE_PERIOD]: newFilteredBetStatuses.challengePeriod,
      [ShownFilteredBetStatusesEnum.COMPLETED]: newFilteredBetStatuses.resolved,
    };
    
    changeFilterQueriesToURL(shownFilteredBetStatuses, "bet_status");

    const newBetStatusesArr = Object.keys(newFilteredBetStatuses).filter((key) => (newFilteredBetStatuses as IndexableI)[key]) as BetStatusEnum[];
    handleFilterBetStatuses(newBetStatusesArr);
  };

  let isActive = false;
  if (type === "completed") {
    isActive = betStatus.resolved && betStatus.unresolved && betStatus.cancelled;
  } else {
    isActive = (betStatus as IndexableI)[type];
  }

  return (
    <li className="border-b border-solid border-doveGray">
      <Checkbox
        onChange={handleOnClick}
        value={isActive}
        color="yellow"
        text={text}
        name={type}
        className="!w-full p-4"
      />
    </li>
  );
};

export default BetStatusListItem;
