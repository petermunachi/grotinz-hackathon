import { useLayoutEffect, useState } from "react";
import { useLingui } from "@lingui/react/macro";
import { useFormikContext } from "formik";
import moment from "moment-timezone";
import styled from "styled-components";
import { BetDatesTypeEnum } from "utils/types.type";

import { Input } from "components/createBetPage/Main/StyledComponents";
import { IndexableI } from "components/shared/Types.type";

import { FormSubHeader } from "../../shared/FormWrapper";
import { FormValuesI } from "..";

const SCDateInput = styled(Input)`
  font-size: 0.875rem;
  width: 100%;
  max-width: 65%;

  &::-webkit-datetime-edit-text {
    font-size: 0.875rem;
  }
  &::-webkit-datetime-edit-month-field {
    font-size: 0.875rem;
  }
  &::-webkit-datetime-edit-day-field {
    font-size: 0.875rem;
  }
  &::-webkit-datetime-edit-year-field {
    font-size: 0.875rem;
  }
  &::-webkit-inner-spin-button {
    display: none;
  }
  &::-webkit-calendar-picker-indicator {
    filter: invert(0.8);
    cursor: pointer;
  }
`;

const SCTimeInput = styled(Input)`
  min-width: 30%;
  width: 100%;
  max-width: 35%;
  font-size: 0.875rem;
  text-align: center;
  text-transform: uppercase;

  &::-webkit-calendar-picker-indicator {
    display: none;
  }
  &::-webkit-clear-button {
    display: none;
  }
  &::-webkit-inner-spin-button {
    display: none;
  }
`;

interface PropsI {
  type: BetDatesTypeEnum;
  header: string;
}

const DateAndTimeInput = ({ type, header }: PropsI) => {
  const formik = useFormikContext<FormValuesI>();

  // ToDo: Read this from a central setting
  const [time, setTime] = useState<string>(() => moment().format("HH:mm"));
  const [date, setDate] = useState<string>(() => moment().format("YYYY-MM-DD"));
  const {t} = useLingui();
  const selectedTimeZoneOffset = formik?.values.selectedTimeZone?.currentTimeOffsetInMinutes;
  let utcOffsetMinutes: number;

  if (selectedTimeZoneOffset || selectedTimeZoneOffset === 0) {
    utcOffsetMinutes = selectedTimeZoneOffset; // e.g. will be 120 in UTC+0200
  } else utcOffsetMinutes = moment().utcOffset();

  const handleInputChange = (e: any) => {
    let input: string;
    if (e.target.name === "time") {
      input = `${ date } ${ e.target.value }`;
      setTime(e.target.value);
    } else if (e.target.name === "date") {
      input = `${ e.target.value } ${ time }`;
      setDate(e.target.value);
    } else {
      // ToDo: If this should be impossible, then assert(false)
      throw new Error("!");
    }

    const offsetMoment = moment(input, "YYYY-MM-DD HH:mm").utcOffset(
      utcOffsetMinutes,
      true // If input hh:mm is 23:45, passing keepLocalTime=true will assume it is 23:45 at the utcOffsetMinutes timezone
    );

    formik.setFieldValue("betDates", { ...formik?.values.betDates, [type]: offsetMoment.unix() });
  };

  useLayoutEffect(() => {
    if (formik?.values.betDates) {
      const universalTimestampSeconds = (formik?.values.betDates as IndexableI)[type];
      const timeMoment = moment.unix(universalTimestampSeconds);
      setDate(timeMoment.utcOffset(utcOffsetMinutes, false).format("YYYY-MM-DD"));
      setTime(timeMoment.utcOffset(utcOffsetMinutes, false).format("HH:mm"));
    }
  }, [selectedTimeZoneOffset]);

  return (
    <>
      <FormSubHeader isRequired className="!text-sm !font-medium">
        {header}
      </FormSubHeader>
      <div className="flex items-center justify-between gap-4">
        <SCDateInput
          type="date"
          placeholder="MM\DD\YY"
          name={t`date`}
          value={date}
          min={moment().utcOffset(utcOffsetMinutes, false).format("YYYY-MM-DD")}
          onChange={handleInputChange}
          required
        />
        <SCTimeInput type="time" value={time} name="time" onChange={handleInputChange} required />
      </div>
    </>
  );
};

export default DateAndTimeInput;
