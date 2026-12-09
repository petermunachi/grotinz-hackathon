import React, { ReactElement } from "react";
import { Trans } from "@lingui/react/macro";
import usePersistTxToast from "hooks/usePersistTxToast";

const TransactionHistory = (): ReactElement => {
  const { getPendingTxsHistory } = usePersistTxToast();

  const txHistory = getPendingTxsHistory();

  return (
    <div className="mb-4 w-full rounded-2xl border border-lightGray p-4">
      {txHistory.length > 0 ? (
        <ul>
          {txHistory.map((txMessage, index) => (
            <li className="border-b border-b-lightGray" key={index}>
              {txMessage}
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex items-center justify-center">
          <Trans>No pending transactions</Trans>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
