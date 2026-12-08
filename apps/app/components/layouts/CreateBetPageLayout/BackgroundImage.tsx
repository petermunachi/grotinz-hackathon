import { useEffect, useState } from "react";
import Image from "next/legacy/image";
import { useAppSelector } from "redux/store";
import { CATEGORIES, CategoryIdEnum } from "utils/categories";
import getImageUrl from "utils/getImageUrl";

import Portal from "components/shared/Portal";

const BackgroundImage = () => {
  const categoryId = useAppSelector((state) => state.createBetReducer?.createBetForm?.categoryId);

  const [imageBackground, setImageBackground] = useState<string>("");

  const backgroundImageSrc =
    categoryId in CATEGORIES ? CATEGORIES[categoryId as CategoryIdEnum].backgroundImageSrc : "";

  useEffect(() => {
    if (categoryId) setImageBackground(backgroundImageSrc);
  }, [categoryId]);

  if (backgroundImageSrc || imageBackground) {
    return (
      <Portal className={["w-full", "h-full", "z-0"]}>
        <Image
          src={getImageUrl(backgroundImageSrc || imageBackground, true)}
          alt="background-image"
          layout="fill"
          objectFit="cover"
          loading="eager"
          className="h-full w-full blur-md brightness-50"
        />
      </Portal>
    );
  } else return <></>;
};

export default BackgroundImage;
