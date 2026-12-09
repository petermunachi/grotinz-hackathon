import React, { lazy, Suspense, useMemo, useState } from "react";
import { shallowEqual } from "react-redux";
import useResponsive from "hooks/useResponsive";
import { useAppSelector } from "redux/store";
import styled from "styled-components";
import { Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import ImageZoomModal from "components/shared/Modals/ImageZoomModal";
import VideoEmbed from "components/shared/VideoEmbed";

import "swiper/css/navigation";

import OpponentImage from "./OpponentImage";

import "swiper/css";

const BetDescriptionMobile = lazy(() => import("./BetDescriptionMobile"));

// install Swiper modules
// SwiperCore.use([Navigation]);

const SCText = styled.p`
  background: -webkit-linear-gradient(270deg, rgba(255, 255, 255, 1), rgba(255, 255, 255, 0.1));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
`;

const swiperBreakPoints = {
  320: {
    slidesPerView: 3,
  },
  901: {
    slidesPerView: 4,
  },
  1280: {
    slidesPerView: 5,
  },
};

const Header = () => {
  const [imgIndex, setImgIndex] = useState<number | null>(null);

  const { isMobile } = useResponsive();

  const { opponents, title, description, videoSrc } = useAppSelector((state) => {
    const { virtualMarket } = state.betPageReducer;
    return {
      videoSrc: virtualMarket?.videoSrc,
      opponents: virtualMarket?.opponents,
      title: virtualMarket?.title,
      description: virtualMarket?.description,
    };
  }, shallowEqual);

  let renderBody;
  const opponentsLength = opponents?.length;
  if (opponentsLength && opponentsLength > 0) {
    if (opponentsLength === 1) renderBody = <OpponentImage image={opponents[0].image} onClick={() => setImgIndex(0)} />;
    else if (opponentsLength === 2) {
      renderBody = (
        <div className="relative m-auto flex items-start justify-between gap-28 md:gap-32 lg:gap-48">
          <OpponentImage image={opponents[0].image} onClick={() => setImgIndex(0)} />
          <SCText className="absolute left-1/2 top-10 -translate-x-1/2 -translate-y-1/2 text-5xl font-bold md:top-14">
            VS
          </SCText>
          <OpponentImage image={opponents[1].image} onClick={() => setImgIndex(1)} />
        </div>
      );
    } else if (opponentsLength > 2) {
      renderBody = (
        <Swiper modules={[Navigation]} navigation centerInsufficientSlides className="w-full" breakpoints={swiperBreakPoints}>
          {opponents.map((opponent, i) => (
            <SwiperSlide key={opponent.title} className="flex h-full items-start justify-center">
              <OpponentImage image={opponent.image} onClick={() => setImgIndex(i)} />
            </SwiperSlide>
          ))}
        </Swiper>
      );
    }
  }

  const imageArray = useMemo(() => opponents?.map((opponent) => opponent.image), [opponents]) || [];

  return (
    <header
      className="relative m-auto overflow-hidden rounded-md
     border border-solid border-white/20 bg-transparent p-5 text-deepGray md:border-none md:bg-transparent"
    >
      <header className="mb-8 md:mb-20">
        <h1 className="mb-4 break-words text-center text-xl font-bold uppercase md:mb-8 md:text-4xl">{title}</h1>
        <p className="m-auto max-w-[80%] break-words text-center text-sm md:text-base">{description}</p>
      </header>
      <section id="bet-page-header-opponents-image" className="flex items-start justify-center">
        {renderBody}
      </section>

      {videoSrc && (
        <VideoEmbed
          src={videoSrc}
          className="mx-auto mt-8 w-full max-w-[30rem] md:mt-16"
        />
      )}

      {isMobile ? (
        <Suspense fallback={<div></div>}>
          <BetDescriptionMobile />
        </Suspense>
      ) : (
        ""
      )}
      {imageArray?.length > 0 ? (
        <ImageZoomModal
          isOpen={Boolean(typeof imgIndex === "number")}
          setIsOpen={() => setImgIndex(null)}
          imageArray={imageArray}
          imgIndex={imgIndex}
        />
      ) : (
        ""
      )}
    </header>
  );
};

export default Header;
