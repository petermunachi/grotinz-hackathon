import { ButtonHTMLAttributes } from "react";
import { toast } from "react-toastify";
import { useLingui } from "@lingui/react/macro";
import networkConfig from "config/networkConfig";
import { useEthersSigner } from "connectors/ethers";
import { Signer } from "ethers";
import { useAppDispatch, useAppSelector } from "redux/store";
import { SpinnerDotted } from "spinners-react";
import { CHAINS } from "utils/chains";
import { isCorrectNetwork } from "utils/helpers";
import notify from "utils/notify";
import { LogType } from "utils/types.type";
import { useAccount } from "wagmi";

import { webAppReducerActions } from "components/ducks";
import InfoModal from "components/shared/Modals/InfoModal";
import RetryCounter from "components/shared/RetryCounter";

import * as S from "./StyledComponents";

interface ContainerI {
  children: React.ReactNode;
  hasContainer?: boolean;
}

const Container = ({ children, hasContainer }: ContainerI) => {
  return hasContainer ? <S.Container>{children}</S.Container> : <>{children}</>;
};

interface PropsI extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  onClicking?: (accountSigner: Signer) => void;
  title?: string;
  info?: string;
  hasContainer?: boolean;
  /** When set, drives this button's spinner/disabled state instead of global bet-page loading. */
  loading?: boolean;
}

const ConfirmButton = ({ children, onClicking, info, hasContainer, loading, className = "", disabled, ...props }: PropsI) => {
  const signer = useEthersSigner();
  const { address, chainId } = useAccount();
  const dispatch = useAppDispatch();
  const {t} = useLingui();

  const isConnected = Boolean(address && isCorrectNetwork(chainId));
  const isConfirmButtonLoading = useAppSelector((state) => state.webAppReducer.isConfirmButtonLoading);
  const isLoading = loading ?? isConfirmButtonLoading;

  let renderBody: any = t`Connect wallet`;
  if (isConnected && children) renderBody = children;

  const handleOnClick = async () => {
    try {
      if (isLoading) return;
      if (!address) return dispatch(webAppReducerActions.setShowConnectWalletModal(true));
      if (!signer || !address || !isCorrectNetwork(chainId)) {
        return toast.error(`Please connect to ${ CHAINS[networkConfig.networkId].chainName }`);
      }
      if (typeof onClicking === "function") {
        await onClicking(signer);
      }
    } catch (error) {
      if (loading === undefined) {
        dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
      }
      notify(error, LogType.ERROR);
    }
  };

  return (
    <Container hasContainer={hasContainer}>
      <button
        type="button"
        onClick={handleOnClick}
        disabled={disabled || isLoading}
        className={`relative z-10 flex h-14 w-full items-center justify-center
         rounded-md bg-green px-5 text-base font-bold uppercase text-deepGray transition-all ${ className }`}
        {...props}>
        <div className="relative flex items-center gap-2">
          {isLoading ? (
            <div className="flex items-center gap-2">
              {loading !== undefined ? (
                <SpinnerDotted size={20} color="black" thickness={200} enabled />
              ) : (
                <RetryCounter />
              )}
            </div>
          ) : (
            renderBody
          )}
          {info && isConnected ? (
            <InfoModal text={info} iconColor="white" toolTipClassName="!absolute !-right-6 top-1/2 -translate-y-1/2" />
          ) : (
            ""
          )}
        </div>
      </button>
    </Container>
  );
};

export default ConfirmButton;
