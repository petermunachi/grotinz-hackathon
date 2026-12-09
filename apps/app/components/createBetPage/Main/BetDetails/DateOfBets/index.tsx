import { Trans, useLingui } from "@lingui/react/macro";
import { BetDatesTypeEnum } from "utils/types.type";

import { FormHeader } from "../../shared/FormWrapper";

import DateAndTimeInput from "./DateAndTimeInput";
import SelectTimeZone from "./SelectTimeZone";

interface inputDateI {
  title: string;
  type: BetDatesTypeEnum;
}

const DateOfBets = () => {
  const {t} = useLingui();

  const inputDates: inputDateI[] = [
    {
      title: t`Bet start`,
      type: BetDatesTypeEnum.T_OPEN,
    },
    {
      title: t`Bet end`,
      type: BetDatesTypeEnum.T_CLOSE,
    },
    {
      title: t`Result time`,
      type: BetDatesTypeEnum.T_RESOLVE,
    },
  ];

  return (
    <section className="space-y-6">
      <FormHeader>
        <Trans>Date of bets</Trans>
      </FormHeader>
      <SelectTimeZone />
      <ul className="space-y-6">
        {inputDates.map(({ title, type }: inputDateI) => (
          <li key={title}>
            <DateAndTimeInput header={title} type={type} />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default DateOfBets;
