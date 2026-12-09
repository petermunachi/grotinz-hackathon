import {
  createPublicClient,
  createWalletClient,
  http,
  type Hex,
  type Address,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";

const setResultAbi = [
  {
    type: "function",
    name: "setResult",
    stateMutability: "nonpayable",
    inputs: [
      { name: "vmId", type: "uint256" },
      { name: "setOutcomeIndex", type: "uint8" },
    ],
    outputs: [],
  },
] as const;

export type SetResultFn = (args: {
  vmId: string;
  outcomeIndex: number;
}) => Promise<{ ethTxHash: Hex }>;

export function createSetResultClient(opts: {
  privateKey: Hex;
  rpcUrl: string;
  chainId: number;
  platformContract: Address;
}): SetResultFn {
  const account = privateKeyToAccount(opts.privateKey);
  const chain = {
    id: opts.chainId,
    name: `chain-${opts.chainId}`,
    nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 18 },
    rpcUrls: { default: { http: [opts.rpcUrl] } },
  } as const;

  const publicClient = createPublicClient({
    chain,
    transport: http(opts.rpcUrl),
  });
  const walletClient = createWalletClient({
    account,
    chain,
    transport: http(opts.rpcUrl),
  });

  return async ({ vmId, outcomeIndex }) => {
    const hash = await walletClient.writeContract({
      address: opts.platformContract,
      abi: setResultAbi,
      functionName: "setResult",
      args: [BigInt(vmId), outcomeIndex],
      account,
      chain,
    });
    await publicClient.waitForTransactionReceipt({ hash });
    return { ethTxHash: hash };
  };
}
