import { type Address, erc20Abi, formatUnits } from "viem";
import { useReadContracts } from "wagmi";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000" as const;

/**
 * ERC-20 balance read. wagmi 3 `useBalance` is native-only, so token balances
 * go through `balanceOf` / `decimals` / `symbol` and keep the old
 * `{ value, decimals, symbol, formatted }` shape.
 */
export function useErc20Balance({
  address,
  token,
  chainId,
  query,
}: {
  address?: Address;
  token?: Address;
  chainId?: number;
  query?: { enabled?: boolean };
}) {
  const enabled = (query?.enabled ?? true) && !!address && !!token;
  const owner = address ?? ZERO_ADDRESS;
  const tokenAddress = token ?? ZERO_ADDRESS;

  // allowFailure is batch-wide and stays true so a bad `symbol` does not hide a
  // balance. balanceOf / decimals failures are surfaced as isError below.
  const result = useReadContracts({
    contracts: [
      {
        address: tokenAddress,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [owner],
      },
      {
        address: tokenAddress,
        abi: erc20Abi,
        functionName: "decimals",
      },
      {
        address: tokenAddress,
        abi: erc20Abi,
        functionName: "symbol",
      },
    ],
    allowFailure: true,
    chainId,
    query: { enabled },
  });

  const balanceOf = result.data?.[0];
  const decimalsOf = result.data?.[1];
  const symbolOf = result.data?.[2];

  const value = balanceOf?.status === "success" ? balanceOf.result : undefined;
  const decimals = decimalsOf?.status === "success" ? decimalsOf.result : undefined;
  const symbol = symbolOf?.status === "success" ? symbolOf.result : undefined;

  const balanceFailed = balanceOf?.status === "failure";
  const decimalsFailed = decimalsOf?.status === "failure";
  const criticalError =
    balanceOf?.status === "failure"
      ? balanceOf.error
      : decimalsOf?.status === "failure"
        ? decimalsOf.error
        : undefined;

  const data =
    !balanceFailed && !decimalsFailed && value !== undefined && decimals !== undefined
      ? {
          value,
          decimals,
          symbol: symbol ?? "",
          formatted: formatUnits(value, decimals),
        }
      : undefined;

  return {
    data,
    error: criticalError ?? result.error,
    isError: result.isError || balanceFailed || decimalsFailed,
    isLoading: result.isLoading,
    isFetching: result.isFetching,
    refetch: result.refetch,
    status: balanceFailed || decimalsFailed ? "error" : result.status,
  };
}
