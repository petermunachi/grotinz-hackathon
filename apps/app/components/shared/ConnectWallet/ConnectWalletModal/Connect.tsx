import React, { ReactElement, useMemo } from "react";
import { Trans } from "@lingui/react/macro";
import useConnectWallet from "hooks/useConnectWallet";
import useResponsive from "hooks/useResponsive";
import { walletProviders } from "utils/getWalletProviders";

interface ButtonPropsI {
  name: string;
  iconComponentFn: (className?: string) => React.ReactNode;
  onClick: () => void;
}

const ConnectWalletButton = ({ iconComponentFn, name, onClick }: ButtonPropsI): ReactElement => {
  const iconComponent = useMemo(() => iconComponentFn(), []);

  return (
    <button
      type="button"
      className="flex w-full items-center gap-2 rounded-full bg-[#1E1E1E] py-4 pr-4 pl-5"
      onClick={onClick}
    >
      {iconComponent}
      <p className="font-bold text-white">{name}</p>
    </button>
  );
};

const Connect = (): ReactElement => {
  const { connectWallet } = useConnectWallet();
  const { isMobile } = useResponsive();

  return (
    <>
      <ul className="mb-2 grid h-[calc(100%_-_11rem)] gap-3 px-2 overflow-auto">
        {walletProviders.map(({ name, showOnMobile, iconComponentFn, connector }) => {
          if (isMobile === showOnMobile || showOnMobile) {
            return (
              <li key={name} className="h-fit">
                <ConnectWalletButton iconComponentFn={iconComponentFn} name={name} onClick={() => connectWallet(connector)} />
              </li>
            );
          }
        })}
      </ul>
      {
        isMobile && (
          <p className="text-xs my-3">
            <Trans>
              <span className="text-red">*</span> For {" "}
              <span className="font-semibold italic">Metamask</span>{" "}
              choose <span className="font-semibold italic">WalletConnect</span>.
            </Trans>
          </p>
        )}
    </>
  );
};

export default Connect;