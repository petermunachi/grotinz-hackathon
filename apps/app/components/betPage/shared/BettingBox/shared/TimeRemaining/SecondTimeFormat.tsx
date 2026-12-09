import moment from "moment";
import { TimeObjEnum } from "utils/types.type";

import { timeObj } from ".";

interface PropsI {
  handleGetSpecificTimeLeft: (key: TimeObjEnum) => React.ReactNode;
  diffDuration: moment.Duration;
  title?: string;
}

const SecondTimeFormat = ({ handleGetSpecificTimeLeft, diffDuration, title }: PropsI) => {
  const handleRenderTimeMobile = (timeType: TimeObjEnum) => (
    <p className="text-center">
      <span className="w-5 text-center">{handleGetSpecificTimeLeft(timeType)}</span> {timeObj[timeType]}
    </p>
  );

  let renderDays, renderHours, renderMinutes, renderSeconds;

  if (Math.floor(diffDuration.asDays()) > 0) renderDays = handleRenderTimeMobile(TimeObjEnum.DAYS);
  if (Math.floor(diffDuration.asHours()) > 0) renderHours = handleRenderTimeMobile(TimeObjEnum.HOURS);
  if (Math.floor(diffDuration.asMinutes()) > 0) renderMinutes = handleRenderTimeMobile(TimeObjEnum.MINUTES);
  if (Math.floor(diffDuration.asSeconds()) > 0) renderSeconds = handleRenderTimeMobile(TimeObjEnum.SECONDS);

  return (
    <div className="text-right text-deepGray">
      <header className="mb-3 text-base md:text-lg">{title}</header>
      <div className="flex items-center justify-end gap-2 text-sm opacity-60 md:w-40 lg:w-52 ">
        {renderDays}
        {renderHours}
        {renderMinutes}
        {renderSeconds}
      </div>
    </div>
  );
};

export default SecondTimeFormat;
