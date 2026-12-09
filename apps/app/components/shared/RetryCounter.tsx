import { useEffect, useState } from "react";
import networkConfig from "config/networkConfig";
import { useAppDispatch, useAppSelector } from "redux/store";
import { SpinnerDotted } from "spinners-react";
import { SIXTY, UNSPECIFIED_ZERO } from "utils/helpers";
import toastWithHashLink from "utils/toastWithHashLink";
import { useTransactionReceipt } from "wagmi";

import { webAppReducerActions } from "components/ducks";

interface PropsI {
  cancelSubmitting?: () => void;
  className?: string;
}

const RetryCounter = ({ cancelSubmitting, className = "" }: PropsI) => {
  const dispatch = useAppDispatch();

  const [counter, setCounter] = useState<number>(SIXTY);

  const sentTransactionHash = useAppSelector((state) => state.webAppReducer.sentTransactionHash);


  const { isError, isSuccess } = useTransactionReceipt({
    chainId: networkConfig.networkId,
    hash: sentTransactionHash as unknown as `0x${ string }` | undefined,
  });

  useEffect(() => {
    if (isError || isSuccess) {
      setCounter(SIXTY);

      const msgData = isError ?
        { msg: "Unable to mined transaction", type: "error" } :
        { msg: "Transaction mined successfully", type: "success" };

      toastWithHashLink({
        msg: msgData.msg,
        hash: sentTransactionHash as unknown as any,
        type: msgData.type as unknown as any
      });

      dispatch(webAppReducerActions.setSentTransactionHash(undefined));
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));

      cancelSubmitting?.();

    }
  }, [isError, isSuccess]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (counter === UNSPECIFIED_ZERO) {
        setCounter(SIXTY);
        cancelSubmitting?.();
      } else if (counter !== UNSPECIFIED_ZERO && sentTransactionHash) setCounter((prevState) => prevState - 1);
      else setCounter(SIXTY);
    }, 1000);
    return () => clearInterval(interval);
  }, [counter, sentTransactionHash]);

  return (
    <>
      {sentTransactionHash && <p className={`text-sm uppercase ${ className }`}>You can retry in ({counter}) </p>}
      <SpinnerDotted size={20} color="black" thickness={200} enabled />
    </>
  );
};

export default RetryCounter;
