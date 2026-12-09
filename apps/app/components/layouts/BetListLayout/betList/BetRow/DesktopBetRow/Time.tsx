import TimeInSelectedTimeZone from "components/shared/TimeInSelectedTimeZone";

import * as S from "./StyledComponents";

interface PropsI {
  tResultSetMin: string;
  timeOfCommitment?: number;
}

const Time = ({ timeOfCommitment, tResultSetMin }: PropsI) => {
  const time = timeOfCommitment || tResultSetMin;

  return (
    <>
      <S.Title>
        <TimeInSelectedTimeZone time={time} format="DD MMM YYYY" />
      </S.Title>
      <S.SubTitle>
        <TimeInSelectedTimeZone time={time} format="hh:mm A" />
        {/* TODO: @Peter to integrate multiplier here
                      {commitment.committedBeforeTOpen !== undefined && commitment.committedBeforeTOpen && (
                        <S.SubTitle>Pre-opening bet</S.SubTitle>
                      )}
                  */}
      </S.SubTitle>
    </>
  );
};

export default Time;
