
import { FiExternalLink } from "react-icons/fi";
import { Trans, useLingui } from "@lingui/react/macro";

import YellowLink from "components/shared/Links/YellowLink";

import SectionDropdown from "../../shared/SectionDropdown";
import { DropdownPropsI } from "..";

import BridgeButton from "./BridgeButton";

const Bridging = ({ isOpen, handleToggle }: DropdownPropsI) => {
  const {t} = useLingui();
  
  return (
    <SectionDropdown title={t`Bridging`} hashtag="superuser" isOpen={isOpen} handleToggle={handleToggle}>
      <p className="mx-auto mb-12 max-w-[35rem]">
        <Trans>
          If you are a poweruser and would like to bridge your existing ERC-20 (Ethereum) USDT to Polygon or if you would
          like to swap your other tokens already on Polygon to USDT, choose one of the below options.
        </Trans>
      </p>
      <div className="mx-auto mt-10 flex max-w-[35rem] flex-col justify-between gap-8 md:flex-row md:gap-12">
        <BridgeButton />
        <YellowLink
          href="https://quickswap.exchange/#/swap?inputCurrency=MATIC&outputCurrency=0xc2132d05d31c914a87c6611c10748aeb04b58e8f"
          target="_blank"
          rel="noreferrer"
          title="https://quickswap.exchange/#/swap?inputCurrency=MATIC&outputCurrency=0xc2132d05d31c914a87c6611c10748aeb04b58e8f"
          className="!h-12 !border-2 gap-2 !border-solid !border-mirage !text-base outline outline-coolBlue"
        >
          <Trans>Swap for USDT</Trans>
          <FiExternalLink color="black" size={18} className="-mt-[0.125rem]" />
        </YellowLink>
      </div>
    </SectionDropdown>
  );
};

export default Bridging;
