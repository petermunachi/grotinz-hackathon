import { useErc20Balance } from "hooks/useErc20Balance";
import { isNativePaymentToken } from "utils/nativeAsset";
import { type Address, formatUnits } from "viem";
import { useBalance } from "wagmi";

/**
 * Payment balance. Native sentinel uses wagmi `useBalance` (gas token).
 * ERC-20 keeps `useErc20Balance`. Both hooks always run; the unused one is disabled.
 */
export function usePaymentAssetBalance({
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
  const native = isNativePaymentToken(token);
  const enabled = (query?.enabled ?? true) && !!address;

  const erc20 = useErc20Balance({
    address,
    token: native ? undefined : token,
    chainId,
    query: { enabled: enabled && !native && !!token },
  });

  const nativeBalance = useBalance({
    address,
    chainId,
    query: { enabled: enabled && native },
  });

  if (!native) return erc20;

  const data = nativeBalance.data
    ? {
        value: nativeBalance.data.value,
        decimals: nativeBalance.data.decimals,
        symbol: nativeBalance.data.symbol,
        formatted: formatUnits(nativeBalance.data.value, nativeBalance.data.decimals),
      }
    : undefined;

  return {
    data,
    error: nativeBalance.error,
    isError: nativeBalance.isError,
    isLoading: nativeBalance.isLoading,
    isFetching: nativeBalance.isFetching,
    refetch: nativeBalance.refetch,
    status: nativeBalance.status,
  };
}
