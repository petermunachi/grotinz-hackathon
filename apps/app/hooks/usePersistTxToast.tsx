import React, { useEffect, useRef } from "react";
import { FiExternalLink } from "react-icons/fi";
import { shallowEqual } from "react-redux";
import { toast } from "react-toastify";
import networkConfig from "config/networkConfig";
import { useEthersProvider } from "connectors/ethers";
import { useAppDispatch, useAppSelector } from "redux/store";
import { lav2 } from "styles/colors";
import { CHAINS } from "utils/chains";
import { matchesPendingTxForAccount } from "utils/walletNetwork";
import { useAccount } from "wagmi";

import { webAppReducerActions } from "components/ducks";

import { isCorrectNetwork, isTransactionMined } from "../utils/helpers";

const usePersistTxToast = () => {
  const { address, chainId } = useAccount();
  const provider = useEthersProvider();
  const { pendingTransactions } = useAppSelector((state) => state.webAppReducer, shallowEqual);
  const pendingTransactionsRef = useRef(pendingTransactions);
  pendingTransactionsRef.current = pendingTransactions;

  const isRightNetwork = isCorrectNetwork(chainId);
  const dispatch = useAppDispatch();

  const getToastMessage = (message: string, hash: string) => (
    <div>
      {message}{" "}
      <a
        href={`${CHAINS[networkConfig.networkId].blockExplorerUrls}/tx/${hash}`}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2 text-lav2"
      >
        Link
        <FiExternalLink color={lav2} size={15} />
      </a>
    </div>
  );

  const getPendingTxsHistory = () => {
    const txs = pendingTransactions.map((pendingTx) => {
      if (matchesPendingTxForAccount(pendingTx, chainId, address)) {
        return getToastMessage(pendingTx.message, pendingTx.hash);
      }
      return <></>;
    });
    return txs;
  };

  useEffect(() => {
    let ignore = false;

    (async () => {
      if (!(provider && isRightNetwork)) return;

      const snapshot = pendingTransactionsRef.current;
      const minedHashes = new Set<string>();
      for (const pendingTx of snapshot) {
        if (chainId !== pendingTx.chainId) continue;
        const isMinedTx = await isTransactionMined(pendingTx.hash, provider);
        if (ignore) return;
        if (isMinedTx) minedHashes.add(pendingTx.hash);
      }

      if (ignore || minedHashes.size === 0) return;

      const latest = pendingTransactionsRef.current;
      const kept = latest.filter((tx) => !(tx.chainId === chainId && minedHashes.has(tx.hash)));
      if (kept.length === latest.length) return;

      dispatch(webAppReducerActions.setPendingTransaction(kept));
    })();

    return () => {
      ignore = true;
    };
  }, [provider, chainId, isRightNetwork, pendingTransactions, dispatch]);

  const persistTxToast = (message: string, hash: string) => {
    dispatch(
      webAppReducerActions.setPendingTransaction([
        ...pendingTransactions,
        {
          message,
          hash,
          chainId: networkConfig.networkId,
          account: address ?? "",
        },
      ])
    );

    toast.info(getToastMessage(message, hash), {
      position: "top-right",
      autoClose: false,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
    });
  };

  return { persistTxToast, getPendingTxsHistory };
};

export default usePersistTxToast;