import React from "react";
import { Trans } from "@lingui/react/macro";
import { useField } from "formik";

import * as SC from "components/createBetPage/Main/StyledComponents";

import { FormLabel } from "../shared/FormWrapper";

const StartingPot = () => {
  const [field] = useField("startingPot");

  return (
    <section className="relative">
      <FormLabel htmlFor="starting-pot">
        <Trans>Starting pot (optional)</Trans>
      </FormLabel>
      <div className="relative">
        <SC.Input id="starting-pot" type="number" min="0" placeholder="0.0" className="!pl-9" {...field} />
        <p className="absolute left-5 top-1/2 -translate-y-1/2 text-sm text-deepGray text-opacity-30">$</p>
      </div>
    </section>
  );
};

export default StartingPot;
