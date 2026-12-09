 
import React, { useState } from "react";
import { FiExternalLink } from "react-icons/fi";
import { Trans } from "@lingui/react/macro";
import Image from "next/legacy/image";
import getImageUrl from "utils/getImageUrl";

import YellowLink from "components/shared/Links/YellowLink";
import ImageZoomModal from "components/shared/Modals/ImageZoomModal";

export interface FormikValuesI {
  ethChainAmount: string;
  polygonChainAmount: string;
}

export enum BridgeSectionEnum {
  WITHDRAW,
  DEPOSIT,
}

const BridgeModalImage = ({ src }: { src: string; }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  return (
    <>
      <button
        className="relative mx-auto mb-12 mt-6 flex h-48 w-5/6 cursor-zoom-in justify-center"
        onClick={() => setIsOpen(true)}
      >
        <Image
          layout="fill"
          loading="eager"
          objectFit="contain"
          src={getImageUrl(`/imgs/helpPage/${src}`, true)}
          alt={src}
          className="!rounded-md !border !border-solid !border-venus bg-coolBlue bg-opacity-30 !p-2"
        />
      </button>
      <ImageZoomModal isOpen={isOpen} setIsOpen={setIsOpen} imageArray={[`/imgs/helpPage/${src}`]} />
    </>
  );
};

const description = [
  <>
    <Trans>
      Click on Bridge.
    </Trans>
    <BridgeModalImage src="polygon-bridge.webp" />
  </>,
];

const BridgeModal = () => {
  return (
    <>
      <section className="h-80 overflow-auto rounded-md border-2 border-solid border-lightGray p-4 text-left">
        <h6 className="mx-auto mb-4 w-fit text-2xl font-bold uppercase">
          <Trans>How to do it</Trans>
        </h6>
        <p className="mx-auto mb-8 w-fit text-base">
          <Trans>Follow these steps after clicking on the link below.</Trans>
        </p>
        <ol className="list-inside list-decimal space-y-4">
          {description?.map((text, i) => (
            <li key={i} className="m-auto text-sm marker:font-bold">
              {text}
            </li>
          ))}
        </ol>
      </section>
      <div className="mt-6 space-y-6">
        <YellowLink
          href="https://wallet.polygon.technology/"
          target="_blank"
          title="https://wallet.polygon.technology/"
          rel="noreferrer"
          className="gap-2 !text-lg"
        >
          <Trans>Bridge</Trans>
          <FiExternalLink color="black" size={18} className="-mt-[0.125rem]" />
        </YellowLink>
        <footer className="rounded-md border border-lightGray bg-athensGray p-5 text-xs text-darkGray">
          <Trans>
            You can repeat the same steps to buy Matic by choosing Matic Polygon as the token you want to receive.
          </Trans>
        </footer>
      </div>
    </>
  );
};

export default BridgeModal;
