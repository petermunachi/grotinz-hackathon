import { useEffect, useRef, useState } from "react";
import { FiExternalLink } from "react-icons/fi";
import { shallowEqual } from "react-redux";
import { toast } from "react-toastify";
import { Trans } from '@lingui/react/macro';
import assert from "assert";
import networkConfig from "config/networkConfig";
import { Signer } from "ethers";
import usePersistTxToast from "hooks/usePersistTxToast";
import { useWagmiParams } from "hooks/useWagmiParams";
import { prepareVirtualMarketClaim, VirtualMarketClaimType } from "lib/graph";
import { useAppDispatch, useAppSelector } from "redux/store";
import { CHAINS } from "utils/chains";
import { formatWithCommas, isCountryBlocked, showError } from "utils/helpers";
import notify from "utils/notify";
import { LogType, StatusMessage } from "utils/types.type";
import { useAccount, useTransactionReceipt } from "wagmi";
import { claimPayouts, claimRefunds } from "web3Api/platformContract";

import { webAppReducerActions } from "components/ducks";
import CongratulationsEffect from "components/shared/CongratulationsEffect";
import MessageBox from "components/shared/messageBox";
import { PreparedClaimI } from "components/shared/Types.type";

import ConfirmButton from "../shared/ConfirmButton";
import LinkToBetListButton from "../shared/DirectToBetListButton";

const ClaimableBetBody = () => {
  const dispatch = useAppDispatch();

  const [statusMessage, setStatusMessage] = useState<StatusMessage>({
    show: false,
    type: "",
    message: "",
  });

  const { persistTxToast } = usePersistTxToast();

  const sentTransactionHash = useAppSelector((state) => state.webAppReducer.sentTransactionHash);

  const { isError, isSuccess } = useTransactionReceipt({
    chainId: networkConfig.networkId,
    hash: sentTransactionHash as unknown as `0x${ string }` | undefined,
  });

  const { resolutionOrCancellationTxHash, userSpecificVirtualMarket, vmId, paymentTokenSymbol } = useAppSelector(
    (state) => {
      const { virtualMarket, userSpecificVirtualMarket } = state.betPageReducer;
      return {
        userSpecificVirtualMarket,
        resolutionOrCancellationTxHash: virtualMarket?.resolutionOrCancellationTxHash,
        vmId: virtualMarket?.id,
        paymentTokenSymbol: virtualMarket?.paymentToken?.symbol,
      };
    },
    shallowEqual
  );

  const { address } = useAccount();
  const [isClaimed, setIsClaimed] = useState<boolean>(false); // Todo: Find a proper way to refresh UI after claim
  const wagmiParams = useWagmiParams();

  const makeBetSuccessMsg = (hash: string, type: string) => {
    return setStatusMessage({
      show: true,
      type,
      message: (
        <a
          target="_blank"
          rel="noreferrer"
          href={`${ CHAINS[networkConfig.networkId].blockExplorerUrls }/tx/${ hash }`}
          className="ml-2 flex items-center gap-2 text-deepGray underline"
        >
          View Transaction
          <FiExternalLink color="white" size={15} />
        </a>
      ),
    });
  };


  const mineToastId = useRef<any>(null);
  // If virtualMarket.state has moved to a Claimable state,
  // but userSpecificVirtualMarket.state has not yet caught up because
  // HTTP response is still in transit,
  // prepareVirtualMarketClaim(userSpecificVirtualMarket) will return null.
  // So we cannot assert(claim), but we have to handle the possibility
  // of claim being null.
  const claim = userSpecificVirtualMarket ? prepareVirtualMarketClaim(userSpecificVirtualMarket) : null;

  // ToDo: Once TypeScript wrappers are generated for the specific query that we are consuming here,
  // it will be no longer necessary to make this assertion.
  assert(resolutionOrCancellationTxHash);

  useEffect(() => {
    if (isError || isSuccess) {
      const type = isSuccess ? "success" : "error";
      makeBetSuccessMsg(String(sentTransactionHash), type);
      setIsClaimed(true);
    }
  }, [isError, isSuccess, isClaimed]);

  const isUserSanctioned = useAppSelector((state) => state.webAppReducer.sanctioned.isUserSanctioned);

  const claimPayoutsOrRefunds = async (claim: PreparedClaimI, accountSigner: Signer): Promise<any> => {
    try {
      if (!vmId) return;

      const isBlocked = await isCountryBlocked();
      if (isBlocked)
        return toast.error(
          <Trans>
            You appear to be located in a restricted jurisdiction, therefore you cannot bet here.
            Please refer to our{" "}
            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Terms and Conditions
            </a>
            {" "}for more information.
          </Trans>
        );
      if (isUserSanctioned) {
        return dispatch(webAppReducerActions.setIsSanctionedModalOpen(true));
      }

      const { claimType, tokenIds } = claim;

      let hash;
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(true));

      if (claimType === VirtualMarketClaimType.Payouts) hash = await claimPayouts(accountSigner, vmId, tokenIds, wagmiParams);
      else hash = await claimRefunds(accountSigner, vmId, tokenIds, wagmiParams);
      dispatch(webAppReducerActions.setSentTransactionHash(hash));
      if (hash) {
        mineToastId.current = persistTxToast("Claiming transaction waiting to be mined at", hash);
      }
      return hash;
    } catch (error: any) {
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
      const { shortMessage, longMessage } = showError(error);
      toast.error(shortMessage);
      notify(`Claiming bet failed with: ${ longMessage.toString() }`, LogType.ERROR);
    }
  };

  let renderContent = <></>;

  if (!address) renderContent = <ConfirmButton hasContainer />;
  else if (!claim) renderContent = <LinkToBetListButton />;
  else if (claim && !isClaimed) {
    const { claimType, totalClaimAmount } = claim;
    const anythingToClaim = totalClaimAmount.gt(0);
    const claimDescription = claimType === VirtualMarketClaimType.Payouts ? "payout" : "refund";
    if (anythingToClaim) {
      renderContent = (
        <>
          <ConfirmButton
            onClicking={(accountSigner: Signer) => claimPayoutsOrRefunds(claim, accountSigner)}
            hasContainer
          >
            You can claim a total {claimDescription} of ${formatWithCommas(totalClaimAmount.toFixed(2))} {paymentTokenSymbol}
          </ConfirmButton>
          <CongratulationsEffect />
        </>
      );
    } else renderContent = <LinkToBetListButton />;
  } else if (claim && isClaimed) renderContent = <LinkToBetListButton />;
  else renderContent = <></>;

  return (
    <>
      {renderContent}
      {statusMessage.show && (
        <div className="flex justify-center">
          <div className="md:w-8/12 w-full font-semibold">
            {<MessageBox type={statusMessage.type} message={statusMessage.message} />}
          </div>
        </div>
      )}
    </>
  );
};

export default ClaimableBetBody;
