import { MarketOperationsManager__factory as PayableMarketOperationsManager__factory } from "@grotinz/contracts/contracts";
import networkConfig from "config/networkConfig";
import { BigNumber, Contract, Signer } from "ethers";
import { MarketOperationsManager__factory, MarketReferralModule__factory, VirtualMarketCreationParamsStruct } from "lib/contracts";
import type { EligibilityPass } from "lib/eligibility/types";
import { Abi } from "viem";
import { type WriteContractParameters } from 'wagmi/actions';

import { WagmiParams } from "./tokenContract";

export type EligibilityPassArgs = EligibilityPass;

export type EligibilityTxAuth = {
  pass: EligibilityPassArgs;
  signature: string;
};

const applyNativeValue = (tx: { value?: BigNumber }, value?: bigint) => {
  if (value !== undefined && value > 0n) {
    tx.value = BigNumber.from(value.toString());
  }
  return tx;
};

const wagmiNativeValue = (value?: bigint) =>
  value !== undefined && value > 0n ? { value } : {};

const shouldUseWagmi = (wagmiParams?: WagmiParams): boolean => {
  return !!(
    wagmiParams?.connectorName === 'Coinbase Wallet' &&
    wagmiParams?.chainId &&
    (wagmiParams.chainId === 8453 || wagmiParams.chainId === 84532) &&
    wagmiParams.writeContractAsync &&
    wagmiParams.capabilities?.paymasterService?.url &&
    wagmiParams.isPaymasterRequest
  );
};

export const commitToVirtualMarket = async (
  signer: Signer,
  amount: BigNumber,
  virtualMarketId: string,
  outcomeIndex: number,
  deadline: number,
  optionalReferrer: string,
  eligibility: EligibilityTxAuth,
  wagmiParams?: WagmiParams,
  nativeValue?: bigint
): Promise<string | null> => {
  const { pass, signature } = eligibility;
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: networkConfig.platformContractAddress as `0x${string}`,
      abi: PayableMarketOperationsManager__factory.abi as Abi,
      functionName: "commitToVirtualMarket",
      args: [virtualMarketId, outcomeIndex, amount, deadline, optionalReferrer, pass, signature],
      ...wagmiNativeValue(nativeValue),
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const mainContract = new Contract(networkConfig.platformContractAddress, PayableMarketOperationsManager__factory.abi, signer);

  const unsignedTrx = await mainContract.populateTransaction.commitToVirtualMarket(
    virtualMarketId,
    outcomeIndex,
    amount,
    deadline,
    optionalReferrer,
    pass,
    signature
  );
  applyNativeValue(unsignedTrx, nativeValue);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

export const createNewVirtualMarket = async (
  signer: Signer,
  params: VirtualMarketCreationParamsStruct,
  optionalReferrer: string,
  eligibility: EligibilityTxAuth,
  wagmiParams?: WagmiParams,
  nativeValue?: bigint
): Promise<string | null> => {
  const { pass, signature } = eligibility;
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const writeParams: WriteContractParameters = {
      address: networkConfig.platformContractAddress as `0x${string}`,
      abi: PayableMarketOperationsManager__factory.abi as Abi,
      functionName: "createVirtualMarket",
      args: [params, optionalReferrer, pass, signature],
      ...wagmiNativeValue(nativeValue),
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(writeParams);
    return hash;
  }

  const mainContract = new Contract(networkConfig.platformContractAddress, PayableMarketOperationsManager__factory.abi, signer);
  const unsignedTrx = await mainContract.populateTransaction.createVirtualMarket(
    params,
    optionalReferrer,
    pass,
    signature,
  );
  applyNativeValue(unsignedTrx, nativeValue);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

export const cancelVirtualMarket = async (
  signer: Signer,
  vmId: string,
  reason: string,
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: networkConfig.platformContractAddress as `0x${string}`,
      abi: MarketOperationsManager__factory.abi as Abi,
      functionName: "cancelVirtualMarketFlagged",
      args: [vmId, reason],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const mainContract = new Contract(networkConfig.platformContractAddress, MarketOperationsManager__factory.abi, signer);
  const unsignedTrx = await mainContract.populateTransaction.cancelVirtualMarketFlagged(vmId, reason);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

export const setResult = async (
  signer: Signer,
  virtualMarketId: string,
  winningOutcomeIndex: number,
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: networkConfig.platformContractAddress as `0x${string}`,
      abi: MarketOperationsManager__factory.abi as Abi,
      functionName: "setResult",
      args: [virtualMarketId, winningOutcomeIndex],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const mainContract = new Contract(networkConfig.platformContractAddress, MarketOperationsManager__factory.abi, signer);
  const unsignedTrx = await mainContract.populateTransaction.setResult(virtualMarketId, winningOutcomeIndex);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

export const finalizeUnsetResult = async (
  signer: Signer,
  virtualMarketId: string,
  winningOutcomeIndex: number,
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: networkConfig.platformContractAddress as `0x${string}`,
      abi: MarketOperationsManager__factory.abi as Abi,
      functionName: "finalizeUnsetResult",
      args: [virtualMarketId, winningOutcomeIndex],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const mainContract = new Contract(networkConfig.platformContractAddress, MarketOperationsManager__factory.abi, signer);
  const unsignedTrx = await mainContract.populateTransaction.finalizeUnsetResult(virtualMarketId, winningOutcomeIndex);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

export const finalizeChallenge = async (
  signer: Signer,
  virtualMarketId: string,
  winningOutcomeIndex: number,
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: networkConfig.platformContractAddress as `0x${string}`,
      abi: MarketOperationsManager__factory.abi as Abi,
      functionName: "finalizeChallenge",
      args: [virtualMarketId, winningOutcomeIndex],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const mainContract = new Contract(networkConfig.platformContractAddress, MarketOperationsManager__factory.abi, signer);
  const unsignedTrx = await mainContract.populateTransaction.finalizeChallenge(virtualMarketId, winningOutcomeIndex);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

export const challengeSetResult = async (
  signer: Signer,
  virtualMarketId: string,
  outcomeIndex: number,
  eligibility: EligibilityTxAuth,
  evidenceHash: `0x${string}`,
  wagmiParams?: WagmiParams,
  nativeValue?: bigint
): Promise<string | null> => {
  const { pass, signature } = eligibility;
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: networkConfig.platformContractAddress as `0x${string}`,
      abi: PayableMarketOperationsManager__factory.abi as Abi,
      functionName: "challengeSetResult",
      args: [virtualMarketId, outcomeIndex, pass, signature, evidenceHash],
      ...wagmiNativeValue(nativeValue),
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const mainContract = new Contract(networkConfig.platformContractAddress, PayableMarketOperationsManager__factory.abi, signer);
  const unsignedTrx = await mainContract.populateTransaction.challengeSetResult(
    virtualMarketId,
    outcomeIndex,
    pass,
    signature,
    evidenceHash,
  );
  applyNativeValue(unsignedTrx, nativeValue);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

export const cancelVirtualMarketUnresolvable = async (
  signer: Signer,
  virtualMarketId: string,
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: networkConfig.platformContractAddress as `0x${string}`,
      abi: MarketOperationsManager__factory.abi as Abi,
      functionName: "cancelVirtualMarketUnresolvable",
      args: [virtualMarketId],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const mainContract = new Contract(networkConfig.platformContractAddress, MarketOperationsManager__factory.abi, signer);
  const unsignedTrx = await mainContract.populateTransaction.cancelVirtualMarketUnresolvable(virtualMarketId);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

export const confirmUnchallengedResult = async (
  signer: Signer,
  virtualMarketId: string,
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: networkConfig.platformContractAddress as `0x${string}`,
      abi: MarketOperationsManager__factory.abi as Abi,
      functionName: "confirmUnchallengedResult",
      args: [virtualMarketId],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const mainContract = new Contract(networkConfig.platformContractAddress, MarketOperationsManager__factory.abi, signer);
  const unsignedTrx = await mainContract.populateTransaction.confirmUnchallengedResult(virtualMarketId);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

export const claimRefunds = async (
  signer: Signer,
  virtualMarketId: string,
  tokenIds: BigNumber[],
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: networkConfig.platformContractAddress as `0x${string}`,
      abi: MarketOperationsManager__factory.abi as Abi,
      functionName: "claimRefunds",
      args: [virtualMarketId, tokenIds],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const mainContract = new Contract(networkConfig.platformContractAddress, MarketOperationsManager__factory.abi, signer);
  const unsignedTrx = await mainContract.populateTransaction.claimRefunds(virtualMarketId, tokenIds);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

export const claimPayouts = async (
  signer: Signer,
  virtualMarketId: string,
  tokenIds: BigNumber[],
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: networkConfig.platformContractAddress as `0x${string}`,
      abi: MarketOperationsManager__factory.abi as Abi,
      functionName: "claimPayouts",
      args: [virtualMarketId, tokenIds],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const mainContract = new Contract(networkConfig.platformContractAddress, MarketOperationsManager__factory.abi, signer);
  const unsignedTrx = await mainContract.populateTransaction.claimPayouts(virtualMarketId, tokenIds);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

const filterValidReferralMarketIds = async (signer: Signer, marketIds: BigNumber[]): Promise<BigNumber[]> => {
  if (!signer || marketIds.length === 0) {
    return marketIds;
  }

  const referralContract = new Contract(
    networkConfig.platformReferralContractAddress,
    MarketReferralModule__factory.abi,
    signer,
  );

  try {
    await referralContract.callStatic.claimReferralRewards(marketIds);
    return marketIds;
  } catch (error) {
    const validIds: BigNumber[] = [];
    for (const marketId of marketIds) {
      try {
        await referralContract.callStatic.claimReferralRewards([marketId]);
        validIds.push(marketId);
      } catch (singleError) {
        // Skip markets that cannot be claimed on-chain
      }
    }
    return validIds;
  }
};

export const claimReferralRewards = async (
  signer: Signer,
  marketIds: BigNumber[],
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  const filteredMarketIds = await filterValidReferralMarketIds(signer, marketIds);
  if (!filteredMarketIds.length) {
    return null;
  }

  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: networkConfig.platformReferralContractAddress as `0x${string}`,
      abi: MarketReferralModule__factory.abi as Abi,
      functionName: "claimReferralRewards",
      args: [filteredMarketIds],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const referralContract = new Contract(networkConfig.platformReferralContractAddress, MarketReferralModule__factory.abi, signer);
  const unsignedTrx = await referralContract.populateTransaction.claimReferralRewards(filteredMarketIds);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

export const sweepExpiredMarketRewards = async (
  signer: Signer,
  vmId: BigNumber,
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: networkConfig.platformReferralContractAddress as `0x${string}`,
      abi: MarketReferralModule__factory.abi as Abi,
      functionName: "sweepExpiredMarketRewards",
      args: [vmId],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const referralContract = new Contract(networkConfig.platformReferralContractAddress, MarketReferralModule__factory.abi, signer);
  const unsignedTrx = await referralContract.populateTransaction.sweepExpiredMarketRewards(vmId);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

export const bondUsdErc20Token = async (signer: Signer): Promise<string> => {
  const mainContract = MarketOperationsManager__factory.connect(networkConfig.platformContractAddress, signer);

  return await mainContract.connect(signer).bondUsdErc20Token();
};
