import { useRef } from "react";
import { toast } from "react-toastify";
import { Signer } from "ethers";
import usePersistTxToast from "hooks/usePersistTxToast";
import { useWagmiParams } from "hooks/useWagmiParams";
import { useAppDispatch, useAppSelector } from "redux/store";
import { showError } from "utils/helpers";
import notify from "utils/notify";
import { LogType } from "utils/types.type";
import { cancelVirtualMarketUnresolvable } from "web3Api/platformContract";

import { webAppReducerActions } from "components/ducks";

import ConfirmButton from "../shared/ConfirmButton";

const NeverResolvableBetBody = () => {
  const { persistTxToast } = usePersistTxToast();

  const dispatch = useAppDispatch();

  const vmId = useAppSelector((state) => state.betPageReducer?.virtualMarket?.id);
  const mineToastId = useRef<any>(null);
  const isUserSanctioned = useAppSelector((state) => state.webAppReducer.sanctioned.isUserSanctioned);
  const wagmiParams = useWagmiParams();

  const handleResolve = async (accountSigner: Signer): Promise<any> => {
    try {
      if (!vmId) return;
      if (isUserSanctioned) {
        return dispatch(webAppReducerActions.setIsSanctionedModalOpen(true));
      }
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(true));

      const hash = await cancelVirtualMarketUnresolvable(accountSigner, vmId, wagmiParams);

      if (hash) {
        dispatch(webAppReducerActions.setSentTransactionHash(hash));
        mineToastId.current = persistTxToast("Transaction waiting to be mined at", hash);

        return hash;
      }
    } catch (error: any) {
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
      const { shortMessage, longMessage } = showError(error);
      toast.error(shortMessage);
      notify(`Admin resolving zero bet failed with: ${ longMessage.toString() }`, LogType.ERROR);
    }
  };

  return (
    <ConfirmButton onClicking={handleResolve} hasContainer>
      Confirm bet as unresolvable
    </ConfirmButton>
  );
};

export default NeverResolvableBetBody;
