import { useMemo } from "react";
import { useCreatorLockStatus } from "hooks/useCreatorLockStatus";
import { useMarketFeeConfig } from "hooks/useMarketFeeConfig";
import {
  computeCreatorNetFeePercent,
  formatFeePercent,
  getResultSetDeadline,
  validateHostFeePercent,
} from "utils/marketFees";

export type CreateMarketTxStage = "navi" | "payment" | "create" | null;

export interface CreateMarketTxSteps {
  needsNaviApproval: boolean;
  needsPaymentApproval: boolean;
  needsCreateMarket: boolean;
  totalSteps: number;
}

export interface CreateMarketReadinessState {
  canSubmit: boolean;
  blockReason: string | null;
  txStage: CreateMarketTxStage;
  txSteps: CreateMarketTxSteps;
}

export interface CreateMarketReadiness {
  loading: boolean;
  canSubmit: boolean;
  blockReason: string | null;
  txSteps: CreateMarketTxSteps;
  resultSetDeadline: number | null;
  netCreatorFeePercent: string;
  hostFeeValid: boolean;
  hostFeeError: string | null;
}

interface Options {
  rake: number;
  tResolve?: number | null;
  needsPaymentApproval?: boolean;
}

export function useCreateMarketReadiness({
  rake,
  tResolve,
  needsPaymentApproval = false,
}: Options): CreateMarketReadiness {
  const creatorLock = useCreatorLockStatus();
  const feeConfig = useMarketFeeConfig();

  const hostFeeValidation = useMemo(
    () => validateHostFeePercent(rake, feeConfig.maxHostFeePercent),
    [rake, feeConfig.maxHostFeePercent],
  );

  const netCreatorFeePercent = useMemo(
    () => formatFeePercent(computeCreatorNetFeePercent(rake, feeConfig.protocolFeePercent)),
    [rake, feeConfig.protocolFeePercent],
  );

  const resultSetDeadline = tResolve ? getResultSetDeadline(tResolve) : null;

  const txSteps = useMemo((): CreateMarketTxSteps => {
    const needsNavi = creatorLock.enabled && creatorLock.requiresLock && creatorLock.needsNaviApproval;
    const needsPayment = needsPaymentApproval;
    const steps = [needsNavi, needsPayment, true].filter(Boolean);
    return {
      needsNaviApproval: needsNavi,
      needsPaymentApproval: needsPayment,
      needsCreateMarket: true,
      totalSteps: steps.length,
    };
  }, [
    creatorLock.enabled,
    creatorLock.needsNaviApproval,
    creatorLock.requiresLock,
    needsPaymentApproval,
  ]);

  const blockReason = useMemo((): string | null => {
    if (feeConfig.loading || creatorLock.loading) {
      return "Loading market requirements…";
    }
    if (!hostFeeValidation.valid) {
      return hostFeeValidation.error ?? "Invalid host fee.";
    }
    if (creatorLock.enabled && creatorLock.requiresLock && !creatorLock.canProceed) {
      return "Insufficient NAVIT balance for the creator lock.";
    }
    return null;
  }, [
    creatorLock.canProceed,
    creatorLock.enabled,
    creatorLock.loading,
    creatorLock.requiresLock,
    feeConfig.loading,
    hostFeeValidation.error,
    hostFeeValidation.valid,
  ]);

  const canSubmit = blockReason === null;
  const loading = feeConfig.loading || creatorLock.loading;
  const hostFeeValid = hostFeeValidation.valid;
  const hostFeeError = hostFeeValidation.error ?? null;

  return useMemo(
    () => ({
      loading,
      canSubmit,
      blockReason,
      txSteps,
      resultSetDeadline,
      netCreatorFeePercent,
      hostFeeValid,
      hostFeeError,
    }),
    [
      blockReason,
      canSubmit,
      hostFeeError,
      hostFeeValid,
      loading,
      netCreatorFeePercent,
      resultSetDeadline,
      txSteps,
    ],
  );
}
