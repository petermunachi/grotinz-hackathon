import { useField } from "formik";

import * as SC from "components/createBetPage/Main/StyledComponents";
import InfoModal from "components/shared/Modals/InfoModal";

import { FormLabel } from "../shared/FormWrapper";

const Host = () => {
  const [field] = useField("rake");

  return (
    <section>
      <header className="mb-3 flex items-center gap-1">
        <FormLabel htmlFor="host" isRequired className="!m-0">
          Host (%)
        </FormLabel>
        <InfoModal text="This is the hosting fee charged on this prediction market by the market owner." />
      </header>
      <SC.Input
        id="host"
        type="number"
        min="0"
        max="20"
        placeholder="0-20"
        className="w-full text-sm"
        required
        {...field}
      />
    </section>
  );
};

export default Host;
