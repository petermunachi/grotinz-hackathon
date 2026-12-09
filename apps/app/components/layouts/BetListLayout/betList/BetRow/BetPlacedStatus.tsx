import assert from "assert";
import { BetCommitmentInfo, PlacedBetStatusEnum } from "utils/types.type";

import { IndexableI } from "components/shared/Types.type";

const placedBetStatusObj = {
  [PlacedBetStatusEnum.WON]: { title: "Won", bgColorClassName: "bg-green" },
  [PlacedBetStatusEnum.LOST]: { title: "Lost", bgColorClassName: "bg-monza" },
  [PlacedBetStatusEnum.DRAW]: { title: "Live", bgColorClassName: "bg-green" },
};

interface PropsI {
  commitment: BetCommitmentInfo | null;
}

const BetPlacedStatus = ({ commitment }: PropsI) => {
  assert(
    commitment?.commitmentOutcome !== undefined,
    "Since isBetsPlaced is true, commitmentOutcome should be defined"
  );
  const { title, bgColorClassName } = (placedBetStatusObj as IndexableI)[commitment.commitmentOutcome];

  return (
    <p
      className={`mx-auto flex h-6 w-16 items-center justify-center overflow-hidden rounded-md bg-opacity-90
                  text-xs text-deepGray transition-all hover:rounded-md md:ml-32 md:absolute md:h-3 md:w-3 md:-translate-y-1/2
                  md:rounded-xl md:text-opacity-0 md:hover:h-6 md:hover:w-16 md:hover:text-opacity-100 ${ bgColorClassName }`}
    >
      {title}
    </p>
  );
};

export default BetPlacedStatus;
