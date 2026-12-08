import { useEffect } from "react";
import { shallowEqual } from "react-redux";
import { toast } from "react-toastify";
import { Signer } from "ethers";
import { useWagmiParams } from "hooks/useWagmiParams";
import { useAppDispatch, useAppSelector } from "redux/store";
import { BetStateEnum } from "utils/betState";
import { showError } from "utils/helpers";
import notify from "utils/notify";
import { LogType } from "utils/types.type";
import { finalizeChallenge, finalizeUnsetResult } from "web3Api/platformContract";

import { setChosenBet } from "components/betPage/ducks";
import { webAppReducerActions } from "components/ducks";

import BetOptions from "../shared/BetOptions";
import ConfirmButton from "../shared/ConfirmButton";
import * as SC from "../shared/StyledComponents";

const AdminMayFinalizeUnsetResultBody = () => {
  const { uiState, chosenBetIndex, chosenBetVMId, betData, isUserAdmin } = useAppSelector((state) => {
    const { betState, chosenBet, betData, isUserAdmin } = state.betPageReducer;
    return {
      uiState: betState?.uiState,
      chosenBetIndex: chosenBet?.index,
      chosenBetVMId: chosenBet?.virtualMarket.id,
      betData,
      isUserAdmin,
    };
  }, shallowEqual);

  const dispatch = useAppDispatch();
  const wagmiParams = useWagmiParams();

  useEffect(() => {
    dispatch(setChosenBet(null));
  }, []);

  const isUserSanctioned = useAppSelector((state) => state.webAppReducer.sanctioned.isUserSanctioned);

  const handleFinalizeResult = async (accountSigner: Signer): Promise<any> => {
    try {
      if ((!chosenBetIndex && chosenBetIndex !== 0) || !chosenBetVMId) return toast.error("Please select an outcome");
      const chosenIndex = chosenBetIndex - 1;
      if (isUserSanctioned) {
        return dispatch(webAppReducerActions.setIsSanctionedModalOpen(true));
      }

      let hash: string | null = null;
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(true));

      if (uiState == BetStateEnum.Active_Closed_ResolvableNow_ResultChallenged)
        hash = await finalizeChallenge(accountSigner, chosenBetVMId, chosenIndex, wagmiParams);
      else if (uiState == BetStateEnum.Active_Closed_ResolvableNow_ResultNone_AdminMayFinalizeUnsetResult)
        hash = await finalizeUnsetResult(accountSigner, chosenBetVMId, chosenIndex, wagmiParams);

      if (hash) {
        dispatch(webAppReducerActions.setSentTransactionHash(hash));
        return hash;
      }
    } catch (error: any) {
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
      const { shortMessage, longMessage } = showError(error);
      toast.error(shortMessage);
      notify(`Admin setting result failed with: ${longMessage.toString()}`, LogType.ERROR);
    }
  };

  // INFO: This component will only be shown if the user is Admin
  if (isUserAdmin) {
    return (
      <SC.Container>
        <header className="mb-6 flex flex-col items-center justify-center">
          <SC.Title className="!mt-0">Admin is logged in, please pick the outcome of the bet.</SC.Title>
        </header>
        <section>
          <BetOptions data={betData} />
          <ConfirmButton onClicking={handleFinalizeResult}>
            Confirm the winning option
          </ConfirmButton>
        </section>
      </SC.Container>
    );
  } else return <></>;
};

export default AdminMayFinalizeUnsetResultBody;
