import React, { useEffect, useId, useState } from "react";
import { Trans, useLingui } from "@lingui/react/macro";
import { useFormikContext } from "formik";
import { NumbersOfOpponentsEnum } from "utils/types.type";

import { LocalOpponentI } from "components/createBetPage/ducks";
import CustomSelect from "components/shared/CustomSelect";

import { FormLabel } from "../shared/FormWrapper";

import { FormikValuesI } from ".";

const localOpponent: LocalOpponentI = { image: "", id: "" };

interface SelectedOptionI {
  label: NumbersOfOpponentsEnum | null;
  value: NumbersOfOpponentsEnum | null;
}

const selectOptions: SelectedOptionI[] = [
  {
    label: NumbersOfOpponentsEnum.SINGLE,
    value: NumbersOfOpponentsEnum.SINGLE,
  },
  {
    label: NumbersOfOpponentsEnum.TWO,
    value: NumbersOfOpponentsEnum.TWO,
  },
  {
    label: NumbersOfOpponentsEnum.MULTIPLE,
    value: NumbersOfOpponentsEnum.MULTIPLE,
  },
];

const betTypes = {
  [NumbersOfOpponentsEnum.SINGLE]: [localOpponent],
  [NumbersOfOpponentsEnum.TWO]: [localOpponent, localOpponent],
  [NumbersOfOpponentsEnum.MULTIPLE]: [localOpponent, localOpponent, localOpponent],
};

const SelectOpponentsNum = () => {
  const formik = useFormikContext<FormikValuesI>();
  const idPrefix = useId();
  const [selectedOption, setSelectedOption] = useState<SelectedOptionI>({
    label: null,
    value: null,
  });
  const {t} = useLingui();

  const handleOnChange = (newValue: any) => {
    formik.setFieldValue("betType", newValue.value);

    const newOpponents = betTypes[newValue.value as NumbersOfOpponentsEnum];
    const newOpponentsWithIds = newOpponents.map((newOpponent) => ({
      ...newOpponent,
      id: `${ idPrefix }#opponent#${ Math.random() }`,
    }));
    formik.setFieldValue("opponents", newOpponentsWithIds);

    const newOptions = [
      { title: "", id: `${ idPrefix }#option#${ Math.random() }` },
      { title: "", id: `${ idPrefix }#option#${ Math.random() }` },
    ];
    formik.setFieldValue("options", newOptions);

    formik.setFieldValue("startingPot", "");
  };

  useEffect(() => {
    const newSelectedBetType = formik?.values.betType;

    const newSelectedOption = {
      value: newSelectedBetType,
      label: newSelectedBetType,
    };

    setSelectedOption(newSelectedOption);
  }, [formik?.values.betType]);

  return (
    <CustomSelect
      options={selectOptions}
      name="bet-opponents-select"
      handleOnChange={handleOnChange}
      value={selectedOption}
      modalHeader={t`Type of bet`}
      label={
        <FormLabel isRequired>
          <Trans>Type of bet</Trans>
        </FormLabel>
      }
      components={{
        Input: () => <></>,
        Control: () => <></>,
      }}
      isRequired
      buttonClassName="!w-full !bg-brightGray !border-none !text-white"
      dropDownClassName="!bg-brightGray"
      modalClassName="!h-fit"
    />
  );
};

export default SelectOpponentsNum;
