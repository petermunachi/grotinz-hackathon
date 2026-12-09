import { TransactionResponse } from "@ethersproject/providers";
import networkConfig from "config/networkConfig";
import { BigNumber, Contract, ethers, Signer } from "ethers";
import { ERC20__factory } from "lib/contracts";
import { erc20Abi, maxUint256 } from "viem";
import { type WriteContractParameters } from 'wagmi/actions';

export type WagmiParams = {
  connectorName?: string;
  chainId?: number;
  writeContractAsync?: (params: WriteContractParameters) => Promise<`0x${string}`>;
  capabilities?: {
    paymasterService?: {
      url: string;
    };
    [key: string]: unknown;
  };
  isPaymasterRequest?: boolean;
};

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

export const getAllowance = async (signer: Signer, tokenAddress: string): Promise<BigNumber> => {
  const tokenContract = ERC20__factory.connect(tokenAddress, signer);

  const account = await signer.getAddress();

  return await tokenContract.connect(signer).allowance(account, networkConfig.platformContractAddress);
};

export const getUserBalance = async (signer: Signer, tokenAddress: string, user: string) => {
  const tokenContract = ERC20__factory.connect(tokenAddress, signer);

  const balance = await tokenContract.connect(signer).balanceOf(user);
  const decimals = await tokenContract.decimals();

  return {
    formatted: ethers.utils.formatUnits(balance, decimals),
    raw: balance,
    symbol: await tokenContract.symbol(),
    decimals,
  };
};

export const transferToken = async (
  signer: Signer,
  tokenAddress: string,
  receiver: string,
  amount: BigNumber
): Promise<string | null> => {
  const tokenContract = ERC20__factory.connect(tokenAddress, signer);

  const unsignedTrx = await tokenContract.populateTransaction.transfer(receiver, amount);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

// Originally we were calling increaseAllowance, however this is not a standard ERC-20 function,
// so we cannot assume that all whitelisted payment-tokens are going to have this function.
// In fact, WMATIC on Polygon mainnet does not: https://polygonscan.com/address/0x0d500b1d8e8ef31e21c99d1db9a6444d3adf1270#code
export const increaseAllowanceIfNecessary = async ({
  signer,
  minAllowanceRequired,
  tokenAddress,
  spender = networkConfig.platformContractAddress,
}: {
  signer: Signer;
  minAllowanceRequired: BigNumber;
  tokenAddress: string;
  spender?: string;
}): Promise<TransactionResponse | null> => {
  const currentAllowance = await getAllowance(signer, tokenAddress);
  const isCurrentAllowanceEnough = currentAllowance.gte(minAllowanceRequired);
  // If current allowance is enough to cover the required transaction,
  // we do nothing; but if the current allowance is not enough to cover the required transaction,
  // then we do not only ask for the required amount,
  // but we go all the way and target an "infinite" allowance
  if (!isCurrentAllowanceEnough) {
    const allowanceAmount = ethers.constants.MaxUint256;
    const tokenContract = ERC20__factory.connect(tokenAddress, signer);
    const tx = await tokenContract.connect(signer).approve(spender, allowanceAmount);
    return tx;
  }
  return null;
};

export const increaseTokenAllowance = async ({
  signer,
  tokenAddress,
  spender = networkConfig.platformContractAddress,
  wagmiParams,
}: {
  signer: Signer;
  tokenAddress: string;
  spender?: string;
  wagmiParams?: WagmiParams;
}): Promise<string | null> => {
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: tokenAddress as `0x${string}`,
      abi: erc20Abi,
      functionName: "approve",
      args: [spender as `0x${string}`, maxUint256],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const tokenContract = new Contract(tokenAddress, ERC20__factory.abi, signer);
  const unsignedTrx = await tokenContract.populateTransaction.approve(spender, ethers.constants.MaxUint256);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};
