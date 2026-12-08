import { useEffect, useLayoutEffect } from "react";
import { useDispatch } from "react-redux";
import useConnectWallet from "hooks/useConnectWallet";
import { useAppSelector } from "redux/store";
import { useAccount } from "wagmi";

import { IndexableI } from "components/shared/Types.type";

import BetDetails from "./Main/BetDetails";
import BetOptionDetails from "./Main/BetOptionDetails";
import ChooseCategory from "./Main/ChooseCategory";
import CreateBetConnectWallet from "./Main/CreateBetConnectWallet";
import EventInformation from "./Main/EventInformation";
import { setStep } from "./ducks";

const renderStepObj = {
  0: <CreateBetConnectWallet />,
  1: <ChooseCategory />,
  2: <EventInformation />,
  3: <BetOptionDetails />,
  4: <BetDetails />,
};

const CreateBet = () => {
  const dispatch = useDispatch();
  const step = useAppSelector((state) => state.createBetReducer?.step);
  const { isRightNetwork } = useConnectWallet();
  const { isConnected } = useAccount();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  useEffect(() => {
    if (isRightNetwork && isConnected && step === 0) {
      dispatch(setStep(1));
    }
  }, [isRightNetwork, isConnected, step, dispatch]);

  return (renderStepObj as IndexableI)[step];
};

export default CreateBet;
