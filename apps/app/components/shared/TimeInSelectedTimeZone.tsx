import React from "react";
import moment from "moment-timezone";
import { useAppSelector } from "redux/store";

interface PropsI {
  format: string;
  time: number | string;
  className?: string;
}

const TimeInSelectedTimeZone = ({ format, time, className }: PropsI) => {
  const currentTimeOffsetInMinutes = useAppSelector(
    (state) => state.webAppReducer?.selectedGlobalTimeZone?.currentTimeOffsetInMinutes
  );

  let renderTime = moment.unix(Number(time)).format(format);

  if (currentTimeOffsetInMinutes || currentTimeOffsetInMinutes === 0) {
    renderTime = moment.unix(Number(time)).utcOffset(currentTimeOffsetInMinutes).format(format);
  }

  return <span className={`whitespace-nowrap ${className}`}>{renderTime}</span>;
};

export default TimeInSelectedTimeZone;
