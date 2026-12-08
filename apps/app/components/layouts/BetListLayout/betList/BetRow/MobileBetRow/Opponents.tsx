import Image from "next/legacy/image";
import getImageUrl from "utils/getImageUrl";
import { extractIpfsHash } from "utils/helpers";

import { OpponentI } from "components/shared/Types.type";

import OpponentsImages from "../../shared/OpponentsImages";

interface PropsI {
  opponents: OpponentI[];
}

const OpponentImage = ({ src }: { src: string; }) => {
  return (
    <Image
      objectFit="cover"
      src={getImageUrl(extractIpfsHash(src).base32Url)}
      width={60}
      height={60}
      loading="eager"
      alt="Opponent image"
      className="relative !m-auto overflow-hidden rounded-full bg-white"
    />
  );
};

const Opponents = ({ opponents }: PropsI) => {
  const opponentsLength = opponents?.length;

  if (opponentsLength === 1) {
    return (
      <div className="mx-auto w-fit">
        <OpponentImage src={opponents[0].image} />
      </div>
    );
  } else if (opponentsLength === 2) {
    return (
      <div className="mx-auto flex items-center justify-center gap-6">
        <OpponentImage src={opponents[0].image} />
        <p className="text-2xl font-bold">VS</p>
        <OpponentImage src={opponents[1].image} />
      </div>
    );
  } else if (opponentsLength > 2) {
    return (
      <div className="mx-auto w-fit text-center">
        <OpponentsImages opponents={opponents} />
      </div>
    );
  } else return <></>;
};

export default Opponents;
