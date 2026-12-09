import React from "react";
import { Trans, useLingui } from "@lingui/react/macro";
import { useField } from "formik";

import { FormLabel } from "../shared/FormWrapper";
import * as SC from "../StyledComponents";

const EventDescription = () => {
  const [field] = useField("description");
  const {t} = useLingui();

  return (
    <section className="relative">
      <FormLabel htmlFor="event-description" isRequired>
        <Trans>
          Event Description
        </Trans>
      </FormLabel>
      <SC.Textarea
        id="event-description"
        placeholder={t`Describe in detail the essence of the event`}
        maxLength={150}
        required
        title={t`Please add some description to your bet.`}
        {...field}
      />
    </section>
  );
};

export default EventDescription;
