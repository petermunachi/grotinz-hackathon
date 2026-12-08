import Image from "next/legacy/image";
import getImageUrl from "utils/getImageUrl";
import { imagePlaceholder } from "utils/imagesPlaceholder";

interface OpponentImagePropsI {
  image: string;
  onClick: () => void;
}

const OpponentImage = ({ image, onClick }: OpponentImagePropsI) => {
  return (
    <button
      className="relative mx-auto h-20 max-h-[5rem] w-20 max-w-[7.5rem] cursor-zoom-in overflow-hidden rounded-full
                 border-2 border-white/20 bg-mirage md:h-28 md:max-h-[7.5rem] md:w-28"
      onClick={onClick}
    >
      <Image
        layout="fill"
        loading="eager"
        objectFit="contain"
        src={getImageUrl(image)}
        alt={image}
        placeholder="blur"
        blurDataURL={imagePlaceholder}
      />
    </button>
  );
};

export default OpponentImage;
