import { useMemo, useState } from "react";
import Image from "next/legacy/image";
import {
  letterAvatar,
  OPPONENT_IMAGE_FALLBACK,
  resolveOpponentImageSrc,
} from "utils/opponentImage";

import { OpponentI } from "components/shared/Types.type";

interface PropsI {
  opponents: OpponentI[];
}

const OpponentAvatar = ({ opponent, index }: { opponent: OpponentI; index: number }) => {
  const initial = useMemo(
    () => resolveOpponentImageSrc(opponent.image, opponent.title, index),
    [opponent.image, opponent.title, index],
  );
  const [src, setSrc] = useState(initial);

  return (
    <div className="relative -ml-3 mr-0 h-12 w-12 rounded-full transition-all lg:hover:mr-5 border-1">
      <div
        className="absolute left-1/2 top-1/2 z-10 h-[calc(3rem_-_1px)]
                   w-[calc(3rem_-_1px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-deepGray"
      />
      <Image
        layout="fill"
        objectFit="cover"
        loading="eager"
        src={src}
        alt={opponent.title || "opponent"}
        objectPosition="center"
        className="relative z-20 overflow-hidden rounded-full"
        onError={() => {
          const next = letterAvatar(opponent.title || "?", index);
          setSrc((prev) => (prev === next ? OPPONENT_IMAGE_FALLBACK : next));
        }}
      />
    </div>
  );
};

const OpponentsImages = ({ opponents }: PropsI) => {
  return (
    <div className="relative flex items-center">
      {opponents.map((opponent, index) =>
        opponent.image || opponent.title || opponent.id ? (
          <OpponentAvatar
            key={opponent.id || `${opponent.title}-${index}`}
            opponent={opponent}
            index={index}
          />
        ) : null,
      )}
    </div>
  );
};

export default OpponentsImages;
