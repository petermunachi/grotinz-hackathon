import React from "react";
import Image from "next/legacy/image";
import getImageUrl from "utils/getImageUrl";

const BackgroundImage = () => {
  return (
    <Image
      layout="fill"
      loading="eager"
      objectFit="cover"
      src={getImageUrl("/imgs/app-background.webp", true)}
      alt=""
      className="!fixed left-0 top-0 h-full w-full blur-md"
      objectPosition="top"
      priority
    />
  );
};

export default BackgroundImage;
