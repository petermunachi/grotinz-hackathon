import { useEffect, useRef } from "react";
import { shallowEqual } from "react-redux";
import { toast } from "react-toastify";
import { Signer } from "ethers";
import usePersistTxToast from "hooks/usePersistTxToast";
import { useWagmiParams } from "hooks/useWagmiParams";
import { useAppDispatch, useAppSelector } from "redux/store";
import { showError } from "utils/helpers";
import notify from "utils/notify";
import { LogType } from "utils/types.type";
import { finalizeChallenge } from "web3Api/platformContract";

import { setChosenBet } from "components/betPage/ducks";
import { webAppReducerActions } from "components/ducks";

import BetOptions from "../shared/BetOptions";
import ConfirmButton from "../shared/ConfirmButton";
import * as SC from "../shared/StyledComponents";

const ResultChallengedBetBody = () => {
  const { persistTxToast } = usePersistTxToast();

  const { vmId, chosenBetIndex, betData, isUserAdmin } = useAppSelector((state) => {
    const { virtualMarket, chosenBet, betData, isUserAdmin } = state.betPageReducer;
    return {
      vmId: virtualMarket?.id,
      chosenBetIndex: chosenBet?.index,
      betData,
      isUserAdmin,
    };
  }, shallowEqual);

  const dispatch = useAppDispatch();
  const wagmiParams = useWagmiParams();
  const mineToastId = useRef<any>(null);
  const isUserSanctioned = useAppSelector((state) => state.webAppReducer.sanctioned.isUserSanctioned);

  useEffect(() => {
    dispatch(setChosenBet(null));
  }, []);

  const handleFinalizeChallenge = async (accountSigner: Signer): Promise<any> => {
    try {
      if (!vmId) return;
      if (!chosenBetIndex && chosenBetIndex !== 0) {
        return toast.error("Please select an outcome");
      }
      if (isUserSanctioned) {
        return dispatch(webAppReducerActions.setIsSanctionedModalOpen(true));
      }

      const chosenIndex = chosenBetIndex - 1;
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(true));

      const hash = await finalizeChallenge(accountSigner, vmId, chosenIndex, wagmiParams);

      if (hash) {
        dispatch(webAppReducerActions.setSentTransactionHash(hash));
        mineToastId.current = persistTxToast("Transaction waiting to be mined at", hash);
      }
    } catch (error: any) {
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
      const { shortMessage, longMessage } = showError(error);
      toast.error(shortMessage);
      notify(`Finalizing challenge failed with: ${longMessage.toString()}`, LogType.ERROR);
    }
  };

  if (isUserAdmin) {
    return (
      <SC.Container>
        <header className="mb-6 flex flex-col items-center justify-center">
          <SC.Title className="!mt-0">Admin is logged in, please pick the outcome to finalize the challenge.</SC.Title>
        </header>
        <section>
          <BetOptions data={betData} />
          <ConfirmButton onClicking={handleFinalizeChallenge}>
            Finalize challenge
          </ConfirmButton>
        </section>
      </SC.Container>
    );
  } else return <></>;
};

export default ResultChallengedBetBody;

