import { shallowEqual } from "react-redux";
import { Trans } from "@lingui/react/macro";
import networkConfig from "config/networkConfig";
import useConnectWallet from "hooks/useConnectWallet";
import { usePaymentAssetBalance } from "hooks/usePaymentAssetBalance";
import useGetBetListReducer from "hooks/useGetBetListReducer";
import { useAppSelector } from "redux/store";
import { CHAINS } from "utils/chains";
import { nativeGasLabel, paymentTokenLabel } from "utils/walletNetwork";
import { formatUnits } from "viem";
import { useAccount, useBalance } from "wagmi";

import BorderButton from "components/shared/Buttons/BorderButton";

const WalletBalance = () => {
  const { address } = useAccount();

  const { disconnectWallet } = useConnectWallet();

  const { title } = useGetBetListReducer();
  const { currentBets } = useAppSelector(
    (state) => state[title]
  );

  const { paymentToken: betPagePaymentToken } =
    useAppSelector((state) => {
      const { virtualMarket: vf } = state.betPageReducer;
      return {
        paymentToken: vf?.paymentToken,
      };
    }, shallowEqual);

  const paymentToken = betPagePaymentToken || currentBets[0]?.virtualMarket.paymentToken;

  const paymentTokenBalance = usePaymentAssetBalance({
    address,
    token: paymentToken?.address as unknown as `0x${ string }`,
    chainId: networkConfig.networkId,
  });

  const nativeTokenBalance = useBalance({
    address,
    chainId: networkConfig.networkId,
  });

  const chainNativeSymbol = String(CHAINS[networkConfig.networkId].nativeCurrency.symbol);
  const gasLabel = chainNativeSymbol.toUpperCase() === "USDC" ? nativeGasLabel() : chainNativeSymbol;
  const paymentLabel = paymentTokenLabel(paymentToken?.symbol, paymentToken?.address);

  // const WMONBalance = useBalance({
  //   address,
  //   token: WMON.address as unknown as `0x${string}`,
  //   chainId: networkConfig.networkId,
  // });

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-8 mt-6 text-sm">
        
        <div className="flex flex-col items-start gap-2 w-full md:min-w-[12rem]">
          <p className="text-sm whitespace-nowrap">
            <Trans>
              Wallet Balance: {gasLabel}
              </Trans>
              </p>
          <div className="flex items-center rounded-lg border border-[#D2D2D2] p-3 md:p-4 w-full">
            <p className="text-base md:text-lg font-bold truncate">
              {nativeTokenBalance.data
                ? Number(formatUnits(nativeTokenBalance.data.value, nativeTokenBalance.data.decimals)).toFixed(6)
                : "0.00"}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 w-full md:min-w-[12rem]">
          <p className="text-sm whitespace-nowrap">
            <Trans>
              Wallet Balance: {paymentLabel}
            </Trans>
          </p>
          <div className="flex items-center rounded-lg border border-[#D2D2D2] p-3 md:p-4 w-full">
            <p className="text-base md:text-lg font-bold truncate">
              {paymentTokenBalance.data
                ? Number(paymentTokenBalance.data.formatted).toFixed(2)
                : "—"}
            </p>
          </div>
        </div>

        {/* <div className="flex flex-col items-start gap-2 w-full md:min-w-[12rem]">
          <p className="text-sm whitespace-nowrap">Wallet Balance: WMON</p>
          <div className="flex items-center rounded-lg border border-[#D2D2D2] p-3 md:p-4 w-full">
            <p className="text-base md:text-lg font-bold truncate">
              {Number(WMONBalance.data?.value).toFixed(2) || "0.00"}
            </p>
          </div>
        </div> */}
      </div>
      
      <BorderButton
        className="w-full text-xs capitalize mt-4 md:mt-3"
        onClick={disconnectWallet}
      >
        <Trans>Disconnect</Trans>
      </BorderButton>
    </>
  );
};

export default WalletBalance;
