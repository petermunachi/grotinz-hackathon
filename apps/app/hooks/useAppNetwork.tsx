import { useEffect, useState } from "react";
import { Slide, toast, ToastOptions } from "react-toastify";
import { useQuery } from "@apollo/client";
import networkConfig from "config/networkConfig";
import { PAYMENT_TOKEN } from "graphql/queries";
import store, { useAppDispatch } from "redux/store";
import { persistStore } from "redux-persist";
import { CHAINS } from "utils/chains";
import { INDEXDB_NAME, isCorrectNetwork, NEW_APP_VERSION } from "utils/helpers";
import { shouldShowReconnectToast } from "utils/walletNetwork";
import notify from "utils/notify";
import { LogType } from "utils/types.type";
import { useAccount, useSwitchChain } from "wagmi";

import { webAppReducerActions } from "components/ducks";
import { PaymentTokenI } from "components/shared/Types.type";

import useConnectWallet from "./useConnectWallet";

const toastData: ToastOptions = {
  position: "bottom-left",
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  transition: Slide,
  progress: undefined,
};

const useAppNetwork = () => {
  const { switchChain, isPending, isError, reset } = useSwitchChain();
  // Prefer chainId over chain?.id — wagmi leaves `chain` undefined when the wallet
  // chain is not yet recognized in config, even if MetaMask is already on ARC.
  const { address, chainId } = useAccount();

  const [hasBeenPrompted, setHasBeenPrompted] = useState<boolean>(false);

  const { disconnectWallet } = useConnectWallet();

  const dispatch = useAppDispatch();

  const isRightNetwork = isCorrectNetwork(chainId);
  const APP_VERSION = "APP_VERSION";

  const { } = useQuery<{ paymentTokens: PaymentTokenI[]; }>(PAYMENT_TOKEN, {
    variables: {
      includeTest: true,
    },
    onCompleted (data) {
      if (data && data.paymentTokens) {
        const currencies = data.paymentTokens.filter(({ symbol }) => symbol === "USDT")[0];
        if (currencies) {
          dispatch(webAppReducerActions.setUSDTAddress(currencies.address));
        }
      }
    },
    onError (error) {
      if (error instanceof Error) {
        notify(`Fetching payment method failed with: ${ error.message }`, LogType.ERROR);
      }
    },
  });

  useEffect(() => {
    const handleOnline = () => {
      toast.success("Internet connection restored", toastData);
    };

    const handleOffline = () => {
      toast.warn("Internet connection down", toastData);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (address && !isRightNetwork && !isPending && !hasBeenPrompted) {
      if (switchChain) {
        setHasBeenPrompted(true);
        switchChain(
          { chainId: networkConfig.networkId },
          {
            onError: (error) => {
              if (error.name !== "UserRejectedRequestError") {
                notify(`Connecting wallet failed with: ${error}`, LogType.ERROR);
              }
              disconnectWallet();
            },
          }
        );
      } else {
        toast.warn(
          `Your wallet doesn't support automatic network switching. Please switch to ${CHAINS[networkConfig.networkId].chainName} manually.`,
          toastData
        );
      }
    }
  }, [address, isRightNetwork, switchChain, isPending, hasBeenPrompted]);

  useEffect(() => {
    if (isRightNetwork || !address) {
      // To Avoid multiple prompt to switch network
      setHasBeenPrompted(false);
      if (isRightNetwork && isError) {
        reset();
      }
    }
  }, [isRightNetwork, address, isError, reset]);

  useEffect(() => {
    if (
      shouldShowReconnectToast({
        address,
        isRightNetwork,
        isError,
      })
    ) {
      toast.info(`Please reconnect your wallet to ${CHAINS[networkConfig.networkId].chainName}`);
    }
  }, [isRightNetwork, address, isError]);

  useEffect(() => {
    const localAppVersion = localStorage.getItem(APP_VERSION);
    if (Number(localAppVersion) !== NEW_APP_VERSION) {
      // call the `purge` action on the persistor to clear all persisted data
      persistStore(store).purge();

      // delete indexdb database
      indexedDB.deleteDatabase(INDEXDB_NAME);

      // clear session storage
      sessionStorage.clear();

      // clear cache
      caches.keys().then(function (names) {
        for (const name of names) {
          caches.delete(name);
        }
      });

      localStorage.setItem(APP_VERSION, String(NEW_APP_VERSION));
    }
  }, []);

  return null;
};

export default useAppNetwork;
