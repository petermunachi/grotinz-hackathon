import { Trans, useLingui } from "@lingui/react/macro";
import { useField } from "formik";

import * as SC from "components/createBetPage/Main/StyledComponents";
import InfoModal from "components/shared/Modals/InfoModal";

import { FormLabel } from "../shared/FormWrapper";

const Booster = () => {
  const [field] = useField("multiplier");
  const {t} = useLingui();

  return (
    <section>
      <header className="mb-3 flex items-center gap-1">
        <FormLabel htmlFor="multiplier" isRequired className="!m-0">
          <Trans>Booster</Trans>
        </FormLabel>
        <InfoModal
          text={t`Include here the time incentive for
                early bets. Integer input between 2 and 99. Higher value
                incentivizes early bets.`}
        />
      </header>
      <SC.Input
        id="multiplier"
        type="number"
        min="1"
        max="99"
        placeholder="1-99"
        required
        className="w-full text-sm"
        {...field}
      />
    </section>
  );
};

export default Booster;
