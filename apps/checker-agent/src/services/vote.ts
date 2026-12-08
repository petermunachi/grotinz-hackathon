import {
  createPublicClient,
  createWalletClient,
  http,
  type Address,
  type Hex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";

export const submitChallengeVoteAbi = [
  {
    type: "function",
    name: "submitChallengeVote",
    stateMutability: "nonpayable",
    inputs: [
      { name: "vmId", type: "uint256" },
      { name: "outcomeIndex", type: "uint8" },
    ],
    outputs: [],
  },
] as const;

export type SubmitChallengeVoteFn = (args: {
  vmId: string;
  outcomeIndex: number;
}) => Promise<{ ethTxHash: Hex }>;

export class VoteWriteError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "VoteWriteError";
  }
}

export function createSubmitChallengeVoteClient(opts: {
  privateKey: Hex;
  rpcUrl: string;
  chainId: number;
  platformContract: Address;
}): SubmitChallengeVoteFn {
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
      abi: submitChallengeVoteAbi,
      functionName: "submitChallengeVote",
      args: [BigInt(vmId), outcomeIndex],
      account,
      chain,
    });
    await publicClient.waitForTransactionReceipt({ hash });
    return { ethTxHash: hash };
  };
}
