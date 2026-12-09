import { useState } from "react";
import { Trans } from "@lingui/react/macro";
import { useAppDispatch } from "redux/store";
import { WalletModalStagesEnum } from "utils/types.type";

import { webAppReducerActions } from "components/ducks";
import BorderButton from "components/shared/Buttons/BorderButton";
import CryptoPlatformModal from "components/shared/BuyMaticAndUSDT/CryptoPlatformModal";
import { CryptoPlatformI } from "components/shared/BuyMaticAndUSDT/cryptoPlatforms";

import Section from "./shared/Section";
import SectionTitle from "./shared/SectionTitle";

const TransferOrBuyUSDC = () => {
  const [chosenCryptoPlatform, setChosenCryptoPlatform] = useState<CryptoPlatformI | null>(null);

  const dispatch = useAppDispatch();

  const handleShowWalletTransfer = () => {
    dispatch(webAppReducerActions.setWalletModalStage(WalletModalStagesEnum.TRANSFER));
  };

  return (
    <>
      {/* <Section className="!mt-4 !mb-4">
        <SectionTitle className="!text-base !font-bold !text-black">
          <Trans>Buy USDT</Trans>
        </SectionTitle>
        <ul className="flex flex-wrap items-center justify-center gap-4">
          {CryptoPlatforms().map((cryptoPlatform, index) => (
            <li key={index}>
              <BorderButton
                type="button"
                className="!w-[7.8rem] text-xs capitalize"
                onClick={() => setChosenCryptoPlatform(cryptoPlatform)}
              >
                {cryptoPlatform.title}
              </BorderButton>
            </li>
          ))}
        </ul>
      </Section> */}
      <Section className="!mt-4 !mb-4">
        <SectionTitle className="!text-base !font-bold !text-black">
          <Trans>Transfer</Trans>
        </SectionTitle>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <BorderButton
            className="w-full text-xs capitalize"
            onClick={handleShowWalletTransfer}
          >
            <Trans>Transfer</Trans>
          </BorderButton>
        </div>
      </Section>
      <CryptoPlatformModal
        chosenCryptoPlatform={chosenCryptoPlatform}
        setChosenCryptoPlatform={setChosenCryptoPlatform}
      />
    </>
  );
};

export default TransferOrBuyUSDC;
