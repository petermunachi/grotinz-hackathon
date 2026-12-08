import { useEffect, useRef } from "react";
import { shallowEqual } from "react-redux";
import { toast } from "react-toastify";
import assert from "assert";
import { Signer } from "ethers";
import usePersistTxToast from "hooks/usePersistTxToast";
import { useWagmiParams } from "hooks/useWagmiParams";
import { useAppDispatch, useAppSelector } from "redux/store";
import { showError } from "utils/helpers";
import notify from "utils/notify";
import { LogType } from "utils/types.type";
import { useAccount } from "wagmi";
import { setResult } from "web3Api/platformContract";

import { setChosenBet } from "components/betPage/ducks";
import BetOptions from "components/betPage/shared/BettingBox/shared/BetOptions";
import { webAppReducerActions } from "components/ducks";

import ConfirmButton from "../shared/ConfirmButton";
import * as SC from "../shared/StyledComponents";

const BetCreatorSetResult = () => {

  const { persistTxToast } = usePersistTxToast();

  const { ownerId, chosenBet, betData } = useAppSelector((state) => {
    const { virtualMarket, chosenBet, betData } = state.betPageReducer;
    return { ownerId: virtualMarket?.owner?.id, chosenBet, betData };
  }, shallowEqual);

  const dispatch = useAppDispatch();

  assert(ownerId, "ownerId === null");
  const { address } = useAccount();
  const isUserBetCreator = address?.toLowerCase() == ownerId;
  const mineToastId = useRef<any>(null);
  const wagmiParams = useWagmiParams();

  useEffect(() => {
    dispatch(setChosenBet(null));
  }, []);

  const isUserSanctioned = useAppSelector((state) => state.webAppReducer.sanctioned.isUserSanctioned);

  const handleSetResult = async (accountSigner: Signer): Promise<any> => {
    try {
      if (address?.toLowerCase() !== ownerId) return toast.error("You are not the bet creator");

      if (!chosenBet) return toast.error("Please select an outcome");
      const chosenIndex = chosenBet.index - 1;

      if (isUserSanctioned) {
        return dispatch(webAppReducerActions.setIsSanctionedModalOpen(true));
      }

      dispatch(webAppReducerActions.setIsConfirmButtonLoading(true));

      const hash = await setResult(accountSigner, chosenBet.virtualMarket.id, chosenIndex, wagmiParams);

      if (hash) {
        dispatch(webAppReducerActions.setSentTransactionHash(hash));
        mineToastId.current = persistTxToast("Setting result transaction waiting to be mined at", hash);
      }
      return hash;
    } catch (error: any) {
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
      const { shortMessage, longMessage } = showError(error);
      toast.error(shortMessage);
      notify(`Bet creator setting result failed with: ${longMessage.toString()}`, LogType.ERROR);
    }
  };

  // INFO: This component will only be shown if the user is the bet creator
  if (isUserBetCreator) {
    return (
      <SC.Container>
        <header className="mb-6 flex flex-col items-center justify-center">
          <SC.Title className="!my-4">Please pick the outcome of the bet.</SC.Title>
        </header>
        <section>
          <BetOptions data={betData} />
          <ConfirmButton onClicking={handleSetResult}>
            Confirm the winning option
          </ConfirmButton>
        </section>
      </SC.Container>
    );
  } else return <></>;
};

export default BetCreatorSetResult;
