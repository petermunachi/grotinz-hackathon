import { useEffect, useState } from "react";
import { useLingui } from "@lingui/react/macro";
import useGetBetListReducer from "hooks/useGetBetListReducer";
import useGetPage from "hooks/useGetPage";
import { useAppSelector } from "redux/store";
import { BetStatusEnum, BetStatusI } from "utils/types.type";

import FilterBox from "../FilterBox";
import { DropDownSectionOpenI } from "..";

import BetStatusListItem from "./BetStatusListItem";


interface StatusI {
  type: BetStatusEnum;
  text: string;
}

const initialBetStatus = {
  [BetStatusEnum.LIVE]: false,
  [BetStatusEnum.AWAITING_RESULT]: false,
  [BetStatusEnum.CHALLENGE_PERIOD]: false,
  [BetStatusEnum.RESOLVED]: false,
  [BetStatusEnum.UNRESOLVED]: false,
  [BetStatusEnum.CANCELLED]: false,
};

interface PropsI {
  handleFilterBetStatuses: (status: BetStatusEnum[]) => void;
  isOpen: boolean;
  setIsFilterSectionOpen: React.Dispatch<React.SetStateAction<DropDownSectionOpenI>>;
}

const BetStatus = ({ isOpen, setIsFilterSectionOpen, handleFilterBetStatuses }: PropsI) => {
  const { isBetList } = useGetPage();
  const [betStatus, setBetStatus] = useState<BetStatusI>(initialBetStatus);
  const { title } = useGetBetListReducer();

  const filteredBetStatuses = useAppSelector((state) => state[title].filteredBetStatuses);
  const {t} = useLingui();

  const statuses: StatusI[] = [
    {
      type: BetStatusEnum.LIVE,
      text: t`Live`,
    },
    {
      type: BetStatusEnum.AWAITING_RESULT,
      text: t`Awaiting Result`,
    },
    {
      type: BetStatusEnum.CHALLENGE_PERIOD,
      text: t`Challenge Period`,
    },
  ];


  const handleToggle = () => {
    setIsFilterSectionOpen((prevState) => ({
      categories: false,
      betStatus: !prevState?.betStatus,
      paidStatus: false,
    }));
  };

  useEffect(() => {
    if (filteredBetStatuses.length > 0) {
      filteredBetStatuses.forEach((status) => {
        setBetStatus((prevState) => ({
          ...prevState,
          [status]: true,
        }));
      });
    }
  }, []);

  return (
    <FilterBox title={t`Bet Status`} isOpen={isOpen} onClick={handleToggle}>
      <ul>
        {statuses.map((status) => (
          <BetStatusListItem
            key={status.type}
            handleFilterBetStatuses={handleFilterBetStatuses}
            betStatus={betStatus}
            setBetStatus={setBetStatus}
            text={status.text}
            type={status.type}
          />
        ))}

        {!isBetList && (
          <BetStatusListItem
            handleFilterBetStatuses={handleFilterBetStatuses}
            betStatus={betStatus}
            setBetStatus={setBetStatus}
            text={t`Completed`}
            type="completed"
          />
        )}
      </ul>
    </FilterBox>
  );
};

export default BetStatus;
