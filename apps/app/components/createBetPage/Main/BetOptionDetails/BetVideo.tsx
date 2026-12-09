import { Trans, useLingui } from "@lingui/react/macro";
import { useField } from "formik";

import { FormLabel } from "../shared/FormWrapper";
import * as SC from "../StyledComponents";

const BetVideo = () => {
  const [field] = useField("videoSrc");
  const {t} = useLingui();

  return (
    <section className="relative !my-12">
      <FormLabel htmlFor="videoSrc" className="!mb-8">
        <Trans>Bet Video (Optional)</Trans>
      </FormLabel>
      <SC.Input id="videoSrc" type="url" placeholder={t`Bet Video URL`} title={t`Please add a bet video url.`} {...field} />
    </section>
  );
};

export default BetVideo;
