import { Trans, useLingui } from "@lingui/react/macro";
import { useAppDispatch } from "redux/store";
import styled from "styled-components";
import { coolBlue } from "styles/colors";
import { isCorrectNetwork, shortenAddress } from "utils/helpers";
import { useAccount } from "wagmi";

import { webAppReducerActions } from "components/ducks";
import SectionDropdown from "components/shared/SectionDropdown";

import HelpPageButton from "./shared/HelpPageButton";
import { DropdownPropsI } from ".";

const SCATag = styled.a`
  color: ${ coolBlue };
  cursor: pointer;
  font-weight: 600 !important;
`;

const HelpPageConnectWallet = ({ isOpen, handleToggle }: DropdownPropsI) => {
  const { address, chainId } = useAccount();
  const {t} = useLingui();

  const isWalletConnected = Boolean(address && isCorrectNetwork(chainId));
  const dispatch = useAppDispatch();

  const handleOnWallet = async (): Promise<void> => {
    dispatch(webAppReducerActions.setShowConnectWalletModal(true));
  };

  return (
    <SectionDropdown
      title={t`Connect wallet`}
      hashtag="decentralize"
      isOpen={isOpen}
      handleToggle={handleToggle}
    >
      <div className="mb-12">
        <p>
          <Trans>Follow prompts to Approve and Switch networks on Metamask</Trans>
        </p>
        <Trans>
          Don’t have a{" "}
          <SCATag
            href="https://metamask.io/download/"
            target="_blank"
            title="https://metamask.io/download/"
            rel="noreferrer"
            >
            Metamask
          </SCATag>{" "}
          wallet?{" "}
        </Trans>
        <SCATag
          href="https://metamask.io/download/"
          target="_blank"
          title="https://metamask.io/download/"
          rel="noreferrer"
        >
          <Trans>Get it here!</Trans>
        </SCATag>{" "}
      </div>
      <HelpPageButton className="mx-auto max-w-[25rem]" onClick={handleOnWallet}>
        {isWalletConnected && address ? shortenAddress(address) : "Connect"}
      </HelpPageButton>
    </SectionDropdown>
  );
};

export default HelpPageConnectWallet;
