import Image from "next/legacy/image";
import getImageUrl from "utils/getImageUrl";
import { extractIpfsHash } from "utils/helpers";

import { OpponentI } from "components/shared/Types.type";

interface PropsI {
  opponents: OpponentI[];
}

const OpponentsImages = ({ opponents }: PropsI) => {
  return (
    <div className="relative flex items-center">
      {opponents.map((opponent) =>
        opponent.image ? (
          <div key={opponent.id} className="relative -ml-3 mr-0 h-12 w-12 rounded-full transition-all lg:hover:mr-5 border-1">
            <div
              className="absolute left-1/2 top-1/2 z-10 h-[calc(3rem_-_1px)]
                         w-[calc(3rem_-_1px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-deepGray"
            />
            <Image
              layout="fill"
              objectFit="cover"
              loading="eager"
              src={getImageUrl(extractIpfsHash(opponent.image).base32Url)}
              alt="opponent-image"
              objectPosition="top"
              className="relative z-20 overflow-hidden rounded-full"
            />
          </div>
        ) : (
          <></>
        )
      )}
    </div>
  );
};

export default OpponentsImages;
