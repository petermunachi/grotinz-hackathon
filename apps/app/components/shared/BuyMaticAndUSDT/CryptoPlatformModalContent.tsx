import { useState } from "react";
import { FiExternalLink } from "react-icons/fi";
import Iframe from "react-iframe";
import { toast } from "react-toastify";
import { Trans, useLingui } from "@lingui/react/macro";
import useConnectWallet from "hooks/useConnectWallet";
import Image from "next/legacy/image";
import getImageUrl from "utils/getImageUrl";
import { useAccount } from "wagmi";

import BorderButton from "../Buttons/BorderButton";
import YellowLink from "../Links/YellowLink";
import FullLayoutModal from "../Modals/FullLayoutModal";

import { CryptoPlatformI } from "./cryptoPlatforms";

interface PropsI {
  chosenPlatform: CryptoPlatformI | null;
}

const CryptoPlatformModalContent = ({ chosenPlatform }: PropsI) => {
  const { connector } = useAccount();
  const { showMagicLinkWallet } = useConnectWallet();
  const [showIframe, setShowIframe] = useState<boolean>(false);
  const {
    title = "",
    description = [""],
    url = "",
    imgSrc = "",
    imgAlt = "",
    isMagic = false,
    mtpelerin,
  } = chosenPlatform || {};
  const {t} = useLingui();

  const toggleMtPelerinModal = (value: boolean) => {
    setShowIframe(value);
  };

  const handleShowMagicLinkWalletModal = () => {
    if (connector?.id !== "magicWallet") {
      toast.error("Wallet not connected with Magic Provider");
      return;
    }
    showMagicLinkWallet();
  };

  const handleExternalWallet = () => {
    if (isMagic) handleShowMagicLinkWalletModal();
    else toggleMtPelerinModal(true);
  };

  return (
    <>
      <FullLayoutModal
        handleClose={() => toggleMtPelerinModal(false)}
        isOpen={Boolean(showIframe)}
        header={t`Buy USDT on Mt Pelerin`}
        className="md:h-[40rem] md:w-[30rem]"
        bodyClassName="space-y-6 text-center"
      >
        <Iframe
          url={`https://widget.mtpelerin.com/?type=web&lang=en&tab=buy&bsc=USD&bdc=USDT&net=matic_mainnet&primary=%23e3006f&success=%23e3006f&chain=polygon_mainnet&mylogo=${ window.location.origin }/icon-192x192.png`}
          styles={{ minHeight: "600px", width: "100%" }}
          className="mtpelerin-widget"
        />
      </FullLayoutModal>
      <section className="h-52 overflow-auto rounded-md border-2 border-solid border-lightGray p-4 text-left md:h-80">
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
              {i === 1 && imgSrc && (
                <div className="relative mx-auto mb-12 mt-6 flex h-48 w-5/6 justify-center">
                  <Image
                    layout="fill"
                    loading="eager"
                    objectFit="contain"
                    src={getImageUrl(imgSrc, true)}
                    alt={imgAlt}
                    className="!rounded-md !border !border-solid !border-venus bg-coolBlue bg-opacity-30 !p-2"
                  />
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>
      <div className="mt-6 space-y-6">
        {isMagic || mtpelerin ? (
          <BorderButton
            className="flex items-center gap-2 text-lg w-full"
            onClick={handleExternalWallet}
          >
            {title}
          </BorderButton>
        ) : (
          <YellowLink
            href={url}
            target="_blank"
            title={url}
            rel="noreferrer"
            className="gap-2 !text-lg"
          >
            {title}
            <FiExternalLink color="black" size={18} className="-mt-[0.125rem]" />
          </YellowLink>
        )}

        <footer className="rounded-md border border-lightGray bg-athensGray p-5 text-xs text-darkGray">
          <Trans>You can repeat the same steps to buy Matic by choosing Matic Polygon as the token you want to receive.</Trans>
        </footer>
      </div>
    </>
  );
};

export default CryptoPlatformModalContent;
