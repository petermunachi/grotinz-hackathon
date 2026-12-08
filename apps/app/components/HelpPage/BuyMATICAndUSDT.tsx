import { useState } from "react";
import { Trans, useLingui } from "@lingui/react/macro";

import CryptoPlatformModal from "components/shared/BuyMaticAndUSDT/CryptoPlatformModal";
import {CryptoPlatformI,CryptoPlatforms  } from "components/shared/BuyMaticAndUSDT/cryptoPlatforms";
import InfoModal from "components/shared/Modals/InfoModal";

import SectionDropdown from "../shared/SectionDropdown";

import HelpPageButton from "./shared/HelpPageButton";
import { DropdownPropsI } from ".";

const BuyMATICAndUSDT = ({ isOpen, handleToggle }: DropdownPropsI) => {
  const [chosenCryptoPlatform, setChosenCryptoPlatform] = useState<CryptoPlatformI | null>(null);
  const {t} = useLingui();

  return (
    <SectionDropdown title={t`Buy MATIC and USDT`} hashtag="getinthegame" isOpen={isOpen} handleToggle={handleToggle}>
      <div className="mx-auto mb-12 max-w-[35rem]">
        <Trans>Use Debit & Credit card, Apple pay or bank transfer on a platform of your choice.</Trans>
        <InfoModal
          text={t`You will need MATIC for gas (same like you need ETH for gas on Ethereum)
      + you will need USDT on Polygon to place bets.`}
          wrapperClassName="!inline-block translate-y-1/4 ml-2"
          iconColor="gray"
          modalClassName="w-80"
        />
      </div>
      <ul className="flex w-full flex-col items-center justify-between gap-8 px-8 md:flex-row lg:gap-12">
        {CryptoPlatforms().map((cryptoPlatform) => (
          <li key={cryptoPlatform.title} className="w-full">
            <HelpPageButton
              className="max-w-[25rem]"
              onClick={() => setChosenCryptoPlatform(cryptoPlatform)}
            >
              {cryptoPlatform.title}
            </HelpPageButton>
          </li>
        ))}
      </ul>
      <CryptoPlatformModal
        chosenCryptoPlatform={chosenCryptoPlatform}
        setChosenCryptoPlatform={setChosenCryptoPlatform}
      />
    </SectionDropdown>
  );
};

export default BuyMATICAndUSDT;
