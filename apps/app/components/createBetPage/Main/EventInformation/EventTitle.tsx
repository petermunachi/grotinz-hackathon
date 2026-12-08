import React from "react";
import { useLingui } from "@lingui/react/macro";
import { useField } from "formik";

import { FormLabel } from "../shared/FormWrapper";
import * as SC from "../StyledComponents";

const EventTitle = () => {
  const [field] = useField("title");
  const {t} = useLingui();

  return (
    <section className="relative">
      <FormLabel htmlFor="event-title" isRequired>
        Event Title
      </FormLabel>
      <SC.Input
        id="event-title"
        type="text"
        placeholder={t`Event Title`}
        maxLength={30}
        required
        title={t`Please add a title.`}
        {...field}
      />
    </section>
  );
};

export default EventTitle;
