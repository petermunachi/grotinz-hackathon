import { startTransition } from "react";
import { useLingui } from "@lingui/react/macro";
import { useFormikContext } from "formik";

import { OptionI } from "components/createBetPage/ducks";
import * as SC from "components/createBetPage/Main/StyledComponents";

import { FormikValuesI } from "..";

export interface HTMLInputEvent extends React.ChangeEvent<HTMLInputElement> {
  target: HTMLInputElement & EventTarget;
}

interface PropsI {
  i: number;
  option: OptionI;
}

const Option = ({ option, i }: PropsI) => {
  const formik = useFormikContext<FormikValuesI>();
  const {t} = useLingui();

  const handleOptionOnChange = (e: React.ChangeEvent<HTMLInputElement>, i: number) => {
    startTransition(() => {
      const newOptions = JSON.parse(JSON.stringify(formik?.values.options));
      newOptions[i].title = e.target.value;
      formik.setFieldValue("options", newOptions);
    });
  };

  return (
    <SC.Input
      type="text"
      placeholder={t`Option`}
      maxLength={30}
      defaultValue={option?.title}
      onChange={(e) => handleOptionOnChange(e, i)}
      required
    />
  );
};

export default Option;
