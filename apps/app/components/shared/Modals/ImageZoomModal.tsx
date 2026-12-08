import Image from "next/legacy/image";
import { coolBlue, white } from "styles/colors";
import { Navigation, Pagination, Thumbs } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import getImageUrl from "utils/getImageUrl";

import FullLayoutModal from "components/shared/Modals/FullLayoutModal";

interface PropsI {
  imageArray: string[];
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>> | (() => void);
  imgIndex?: number | null;
}

const ImageZoomModal = ({ imageArray = [], isOpen, setIsOpen, imgIndex = 0 }: PropsI) => {
  const imgArrLength = imageArray?.length;

  return (
    <FullLayoutModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      className="!h-2/3 md:!h-4/5 max-h-[40rem] !w-[80%] !max-w-[60rem] transition-all md:!w-4/5 "
      isDark
      bodyClassName="w-full h-full !py-6"
    >
      {imgArrLength === 1 ? (
        <Image
          loading="eager"
          layout="fill"
          objectFit="contain"
          src={getImageUrl(imageArray[0])}
          alt={imageArray[0]}
          className="h-full w-full md:!py-8"
        />
      ) : (
        <Swiper
          style={{
            // @ts-ignore
            "--swiper-navigation-color": coolBlue,
            "--swiper-pagination-color": coolBlue,
            "--swiper-pagination-bullet-inactive-color": white,
            "--swiper-pagination-bullet-inactive-opacity": "0.4",
          }}
          slidesPerView={1}
          navigation
          initialSlide={imgIndex || 0}
          className="h-full w-full"
          loop
          pagination={{
            clickable: true,
          }}
          modules={[Pagination, Navigation, Thumbs]}
        >
          {imageArray?.map((img, i) => (
            <SwiperSlide key={i}>
              <Image
                layout="fill"
                loading="eager"
                objectFit="contain"
                src={getImageUrl(img)}
                alt={img}
                className="h-full w-full !px-16 md:!py-16"
              />
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </FullLayoutModal>
  );
};

export default ImageZoomModal;
