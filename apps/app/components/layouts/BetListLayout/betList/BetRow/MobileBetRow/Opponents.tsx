import { useState } from "react";
import Image from "next/legacy/image";
import {
  letterAvatar,
  OPPONENT_IMAGE_FALLBACK,
  resolveOpponentImageSrc,
} from "utils/opponentImage";

import { OpponentI } from "components/shared/Types.type";

import OpponentsImages from "../../shared/OpponentsImages";

interface PropsI {
  opponents: OpponentI[];
}

const OpponentImage = ({
  image,
  title,
  index,
}: {
  image?: string;
  title?: string;
  index: number;
}) => {
  const [src, setSrc] = useState(() => resolveOpponentImageSrc(image, title, index));
  return (
    <Image
      objectFit="cover"
      src={src}
      width={60}
      height={60}
      loading="eager"
      alt={title || "Opponent image"}
      className="relative !m-auto overflow-hidden rounded-full bg-white"
      onError={() => {
        const next = letterAvatar(title || "?", index);
        setSrc((prev) => (prev === next ? OPPONENT_IMAGE_FALLBACK : next));
      }}
    />
  );
};

const Opponents = ({ opponents }: PropsI) => {
  const opponentsLength = opponents?.length;

  if (opponentsLength === 1) {
    return (
      <div className="mx-auto w-fit">
        <OpponentImage image={opponents[0].image} title={opponents[0].title} index={0} />
      </div>
    );
  } else if (opponentsLength === 2) {
    return (
      <div className="mx-auto flex items-center justify-center gap-6">
        <OpponentImage image={opponents[0].image} title={opponents[0].title} index={0} />
        <p className="text-2xl font-bold">VS</p>
        <OpponentImage image={opponents[1].image} title={opponents[1].title} index={1} />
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
