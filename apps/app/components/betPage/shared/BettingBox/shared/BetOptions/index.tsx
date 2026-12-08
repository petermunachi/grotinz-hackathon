import { useEffect, useMemo } from "react";
import { useLingui } from "@lingui/react/macro";
import { useAppDispatch, useAppSelector } from "redux/store";
import { OutcomeWithColorI } from "utils/types.type";

import { setChosenBet } from "components/betPage/ducks";
import CustomSelect from "components/shared/CustomSelect";

import BetOptionLabel from "./BetOptionLabel";
import Option from "./Option";

interface PropsI {
  data: OutcomeWithColorI[];
  className?: string;
}

const BetOptions = ({ data, className = "" }: PropsI) => {
  const chosenBet = useAppSelector((state) => state.betPageReducer?.chosenBet);
  const dispatch = useAppDispatch();
  const {t} = useLingui();

  const handleOnChange = (newValue?: any) => {
    if (newValue.value) dispatch(setChosenBet(newValue.value));
  };

  useEffect(() => {
    if (data) dispatch(setChosenBet(data[0]));
  }, []);

  const options = data.map((option) => ({
    label: <BetOptions.Label betOption={option} hasPercentage />,
    value: option,
  }));

  const selectedOption = useMemo(
    () => ({
      label: <BetOptions.Label betOption={chosenBet} />,
      value: chosenBet,
    }),
    [chosenBet]
  );

  return (
    <CustomSelect
      name="bet-options-select"
      components={{
        Option: Option,
        Control: () => <></>,
      }}
      options={options}
      value={selectedOption}
      handleOnChange={handleOnChange}
      buttonLabel={<BetOptions.Label betOption={chosenBet} />}
      wrapperClassName="w-full"
      buttonClassName={`mb-8 !h-14 !items-center !bg-tuna !w-full !border-none !p-4 ${ className }`}
      modalFooter={t`The % shown represents the relative popularity of the betting options. Higher % = more bets on that option`}
      dropDownClassName="!bg-deepGray"
      dropDownWrapperClassName="w-full"
      modalClassName="!h-fit"
      modalHeader={t`Select bet option`}
    />
  );
};

BetOptions.Label = BetOptionLabel;

export default BetOptions;
