import { useLingui } from "@lingui/react/macro";
import useAddFilterQueriesToURL from "hooks/useAddFilterQueriesToURL";
import useGetBetListReducer from "hooks/useGetBetListReducer";
import { useAppSelector } from "redux/store";

import { PaidOutStatusI } from "components/betsPlacedPage/ducks";
import Checkbox from "components/shared/CheckBox";

import FilterBox from "./FilterBox";
import { DropDownSectionOpenI } from ".";

interface PropsI {
  isOpen: boolean;
  handleFilterByPaidOutStatus: (paidOutStatus: PaidOutStatusI) => void;
  setIsFilterSectionOpen: React.Dispatch<React.SetStateAction<DropDownSectionOpenI>>;
}

const PaidStatus = ({ isOpen, setIsFilterSectionOpen, handleFilterByPaidOutStatus }: PropsI) => {
  const reducerBetList = useGetBetListReducer();
  // @ts-ignore
  const { paidOutStatus } = useAppSelector((state) => state[reducerBetList?.title]);
  const changeFilterQueriesToURL = useAddFilterQueriesToURL();
  const {t} = useLingui();

  const handleToggle = () => {
    setIsFilterSectionOpen((prevState) => ({
      categories: false,
      betStatus: false,
      paidStatus: !prevState?.paidStatus,
    }));
  };

  const handleSetPaidOutStatus = (status: keyof PaidOutStatusI) => {
    const newPaidOutStatus = { ...paidOutStatus, [status]: !paidOutStatus[status] };
    handleFilterByPaidOutStatus(newPaidOutStatus);
    changeFilterQueriesToURL(newPaidOutStatus, "paid_out_status");
  };

  return (
    <FilterBox title={t`Paid Status`} isOpen={isOpen} onClick={handleToggle}>
      <ul>
        <li className="border-b border-solid border-doveGray">
          <Checkbox
            onChange={() => handleSetPaidOutStatus("claimed")}
            value={Boolean(paidOutStatus?.claimed)}
            color="yellow"
            text={t`Claimed`}
            name="claimed"
            className="!w-full p-4"
          />
        </li>
        <li className="border-b border-solid border-doveGray">
          <Checkbox
            onChange={() => handleSetPaidOutStatus("unclaimed")}
            value={Boolean(paidOutStatus?.unclaimed)}
            color="yellow"
            text={t`Unclaimed`}
            name="unclaimed"
            className="!w-full p-4"
          />
        </li>
      </ul>
    </FilterBox>
  );
};

export default PaidStatus;
