import { useLingui } from "@lingui/react/macro";
import { useFormikContext } from "formik";

import GroupList from "../../shared/GroupList";
import { FormikValuesI } from "..";

import Option from "./Option";

export interface HTMLInputEvent extends React.ChangeEvent<HTMLInputElement> {
  target: HTMLInputElement & EventTarget;
}

const Options = () => {
  const formik = useFormikContext<FormikValuesI>();
  const {t} = useLingui();

  return (
    <GroupList
      optionTitle={t`Option`}
      setOptions={(value) => formik.setFieldValue("options", value)}
      options={formik?.values.options}
      title={t`Options people can bet on`}
      addButtonText={t`Options`}
      minOptions={2}
    >
      {/* @ts-ignore */}
      <Options.Option />
    </GroupList>
  );
};

Options.Option = Option;

export default Options;
