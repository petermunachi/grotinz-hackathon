import { useRef } from "react";
import { MdOutlineFileUpload } from "react-icons/md";
import Image from "next/legacy/image";
import getImageUrl from "utils/getImageUrl";

import { HTMLInputEvent } from "..";

interface PropsI {
  handleChange: (event: HTMLInputEvent) => void;
  imageSrc: string;
}

const ImageBox = ({ handleChange, imageSrc }: PropsI) => {
  const imageInputRef = useRef<HTMLDivElement | null>(null);

  return (
    <button
      type="button"
      className="relative mx-auto block h-24 w-24 min-w-[3rem] overflow-hidden rounded-md"
      onClick={() => imageInputRef.current?.click()}
    >
      <input
        ref={(ref) => {
          imageInputRef.current = ref;
        }}
        type="file"
        className="hidden"
        onChange={handleChange}
        accept="image/jpg, image/jpeg, image/png, image/gif, image/webp"
      />
      {imageSrc ? (
        <Image
          layout="fill"
          objectFit="contain"
          loading="eager"
          src={getImageUrl(imageSrc)}
          alt={imageSrc}
          className="bg-brightGray"
        />
      ) : (
        <div className="relative flex h-full w-full items-center justify-center rounded-md border border-dashed border-white/20">
          <MdOutlineFileUpload color="white" size={40} />
        </div>
      )}
    </button>
  );
};

export default ImageBox;
