import React from "react";
import { TimeObjEnum } from "utils/types.type";

import ClockColon from "components/icons/ClockColon";

import { timeObj } from ".";

interface PropsI {
  handleGetSpecificTimeLeft: (key: TimeObjEnum) => React.ReactNode;
}

const FirstTimeFormat = ({ handleGetSpecificTimeLeft }: PropsI) => {
  return (
    <section className="flex w-40 justify-between gap-1 md:w-[12.5rem]">
      {Object.keys(timeObj).map((key, i) => {
        const timeKey = key as TimeObjEnum;
        return (
          <React.Fragment key={timeKey}>
            <div className="w-8 text-deepGray">
              <p className="mb-2 text-center md:text-lg ">{handleGetSpecificTimeLeft(timeKey)}</p>
              <p className="m-auto w-fit text-sm uppercase opacity-60">{timeObj[timeKey]}</p>
            </div>
            {i < Object.keys(timeObj).length - 1 ? <ClockColon className="mx-auto mt-1 h-4 md:h-5" /> : ""}
          </React.Fragment>
        );
      })}
    </section>
  );
};

export default FirstTimeFormat;
