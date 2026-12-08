import { useEffect, useState } from "react";
import moment from "moment";
import { numMinDigits } from "utils/helpers";
import { TimeObjEnum } from "utils/types.type";

import FirstTimeFormat from "./FirstTimeFormat";
import SecondTimeFormat from "./SecondTimeFormat";

export const timeObj = {
  days: "DAY",
  hours: "HR",
  minutes: "MIN",
  seconds: "SEC",
};

interface PropsI {
  endTime: number;
  format?: "second" | "first";
  title?: string;
}

const TimeRemaining = ({ endTime, format = "first", title = "" }: PropsI) => {
  const handleGetDurationLeft = (): moment.Duration => {
    const secondsLeft = Math.max(0, endTime - moment().unix()); // if time left is negative, show 0
    return moment.duration(1000 * secondsLeft);
  };

  const [diffDuration, setDiffDuration] = useState<moment.Duration>(() => handleGetDurationLeft());

  const handleGetSpecificTimeLeft = (key: TimeObjEnum) => {
    const objKey = key === TimeObjEnum.DAYS ? "asDays" : key;

    return numMinDigits(Math.floor(diffDuration[objKey]()));
  };

  useEffect(() => {
    if (moment().unix() <= endTime) {
      const intervalId = setInterval(() => {
        const durationLeft = handleGetDurationLeft();
        setDiffDuration(durationLeft);

        if (durationLeft.asSeconds() === 0 && intervalId) clearInterval(intervalId);
      }, 1000);
    }
  }, [endTime]);

  if (format === "second") {
    return (
      <TimeRemaining.SecondTimeFormat
        handleGetSpecificTimeLeft={handleGetSpecificTimeLeft}
        diffDuration={diffDuration}
        title={title}
      />
    );
  } else return <TimeRemaining.FirstTimeFormat handleGetSpecificTimeLeft={handleGetSpecificTimeLeft} />;
};

TimeRemaining.FirstTimeFormat = FirstTimeFormat;
TimeRemaining.SecondTimeFormat = SecondTimeFormat;

export default TimeRemaining;
