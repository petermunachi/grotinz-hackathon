import networkConfig from "config/networkConfig";
import { useErc20Balance } from "hooks/useErc20Balance";
import { type Address,erc20Abi } from "viem";
import { useReadContract } from "wagmi";

interface UsePaymentTokenPositionOptions {
  owner?: Address;
  token?: Address;
  spender: Address;
  chainId?: number;
  enabled?: boolean;
}

export function usePaymentTokenPosition({
  owner,
  token,
  spender,
  chainId = networkConfig.networkId,
  enabled = true,
}: UsePaymentTokenPositionOptions) {
  const isQueryEnabled = enabled && !!owner && !!token;

  const balance = useErc20Balance({
    address: owner,
    token,
    chainId,
    query: { enabled: isQueryEnabled },
  });

  const allowance = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "allowance",
    chainId,
    args: owner && spender ? [owner, spender] : undefined,
    query: { enabled: isQueryEnabled && !!spender },
  });

  return {
    balance,
    allowance,
    isLoading: balance.isLoading || allowance.isLoading,
    refetch: async () => {
      await Promise.all([balance.refetch(), allowance.refetch()]);
    },
  };
}
