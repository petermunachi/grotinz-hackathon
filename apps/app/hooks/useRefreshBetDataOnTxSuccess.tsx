import { useCallback, useEffect, useRef } from "react";
import networkConfig from "config/networkConfig";
import { useAppDispatch, useAppSelector } from "redux/store";
import { useTransactionReceipt } from "wagmi";

import getBetPageData from "components/betPage/ducks/thunk";

const REFRESH_POLL_INTERVAL_MS = 3000;
const MAX_REFRESH_ATTEMPTS = 10;

interface Options {
  vfIntId?: string | null;
  onSuccess?: () => void;
}

/**
 * Re-fetches bet page data once a tracked transaction succeeds so UI updates without page reloads.
 * Optionally runs a caller-provided callback (e.g. to refetch additional queries).
 */
const useRefreshBetDataOnTxSuccess = ({ vfIntId, onSuccess }: Options = {}) => {
  const dispatch = useAppDispatch();
  const sentTransactionHash = useAppSelector((state) => state.webAppReducer.sentTransactionHash);

  const lastHandledHashRef = useRef<string | undefined>();
  const pollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollTimeoutRef.current) {
      clearTimeout(pollTimeoutRef.current);
      pollTimeoutRef.current = null;
    }
  }, []);

  const { isSuccess } = useTransactionReceipt({
    chainId: networkConfig.networkId,
    hash: sentTransactionHash as `0x${string}` | undefined,
  });

  useEffect(() => {
    if (!isSuccess) return;
    if (!sentTransactionHash) return;
    if (lastHandledHashRef.current === sentTransactionHash) return;

    lastHandledHashRef.current = sentTransactionHash;
    onSuccess?.();

    if (!vfIntId) {
      return;
    }

    stopPolling();

    let attempts = 0;

    const triggerRefresh = () => {
      attempts += 1;
      dispatch(getBetPageData(vfIntId));

      if (attempts < MAX_REFRESH_ATTEMPTS) {
        pollTimeoutRef.current = setTimeout(triggerRefresh, REFRESH_POLL_INTERVAL_MS);
      } else {
        pollTimeoutRef.current = null;
      }
    };

    triggerRefresh();
  }, [dispatch, isSuccess, onSuccess, sentTransactionHash, stopPolling, vfIntId]);

  useEffect(() => stopPolling, [stopPolling]);
};

export default useRefreshBetDataOnTxSuccess;

