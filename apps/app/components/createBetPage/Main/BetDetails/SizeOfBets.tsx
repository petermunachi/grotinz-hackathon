import React from "react";
import { Trans, useLingui } from "@lingui/react/macro";
import { useField } from "formik";
import { useAppSelector } from "redux/store";
import { validateAmountPrecision } from "utils/helpers";

import { BetLimitTypeEnum } from "components/createBetPage/ducks";
import * as SC from "components/createBetPage/Main/StyledComponents";
import InfoModal from "components/shared/Modals/InfoModal";

import { FormLabel } from "../shared/FormWrapper";

const betLimitsInputs = [
  {
    title: "Minimum bet",
    description: `If Minimum bet is left unspecified (by passing no value or the value 0),
    the effective minimum commitment (that will be enforced as a lower limit during commitment)
    will be 1 (e.g. 1 wei if the currency is ETH, or 0.000001 USDT if USDT).`,
    type: BetLimitTypeEnum.MIN,
  },
  {
    title: "Maximum bet",
    description: `If Maximum bet is left unspecified (by passing no value or the value 0),
    the effective maximum commitment will be infinite (essentially, no limit)`,
    type: BetLimitTypeEnum.MAX,
  },
];

const SizeOfBets = () => {
  const [field, { }, { setValue }] = useField("betLimit");
  const paymentTokenDecimals = useAppSelector((state) => state.createBetReducer?.createBetForm?.paymentToken?.decimals);

  const handleSetBetLimit = (e: any, type: BetLimitTypeEnum) => {
    const correctInputValue = validateAmountPrecision(e.target.value, paymentTokenDecimals);
    setValue({ ...field.value, [type]: correctInputValue });
  };
  const {t} = useLingui();

  return (
    <section className="space-y-6">
      <FormLabel><Trans>The size of the bets (Optional)</Trans></FormLabel>
      <div className="flex items-center gap-4">
        {betLimitsInputs.map(({ title, description, type }) => (
          <div key={title} className="w-full">
            <header className="!mb-3 flex items-center gap-1">
              <FormLabel htmlFor={title} className="!m-0 !text-sm !font-medium">
                {title}
              </FormLabel>
              <InfoModal text={description} />
            </header>
            <SC.Input
              id={title}
              type="number"
              min="0"
              placeholder={t`Any`}
              value={field.value[type]}
              onChange={(e) => handleSetBetLimit(e, type)}
              className="w-full text-sm"
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default SizeOfBets;
