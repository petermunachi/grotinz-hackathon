import { MarketOperationsManager__factory } from "@grotinz/contracts/contracts";
import networkConfig from "config/networkConfig";
import {
  e18ToPercent,
  FALLBACK_MAX_HOST_FEE_PERCENT,
} from "utils/marketFees";
import { type Address } from "viem";
import { useReadContract } from "wagmi";

const momAbi = MarketOperationsManager__factory.abi;
const momAddress = networkConfig.platformContractAddress as Address;

export interface MarketFeeConfig {
  loading: boolean;
  maxHostFeePercent: number;
  protocolFeePercent: number;
  maxTotalFeeRateE18: bigint | undefined;
  protocolFeeRateE18: bigint | undefined;
  refetch: () => Promise<void>;
}

export function useMarketFeeConfig(): MarketFeeConfig {
  const maxFeeQuery = useReadContract({
    address: momAddress,
    abi: momAbi,
    functionName: "maxTotalFeeRate_e18",
    chainId: networkConfig.networkId,
  });

  const protocolFeeQuery = useReadContract({
    address: momAddress,
    abi: momAbi,
    functionName: "platformFeeRate_e18",
    chainId: networkConfig.networkId,
  });

  const maxTotalFeeRateE18 = maxFeeQuery.data as bigint | undefined;
  const protocolFeeRateE18 = protocolFeeQuery.data as bigint | undefined;

  const maxHostFeePercent = maxTotalFeeRateE18 !== undefined
    ? e18ToPercent(maxTotalFeeRateE18)
    : FALLBACK_MAX_HOST_FEE_PERCENT;

  const protocolFeePercent = protocolFeeRateE18 !== undefined
    ? e18ToPercent(protocolFeeRateE18)
    : 0;

  const refetch = async () => {
    await Promise.all([maxFeeQuery.refetch(), protocolFeeQuery.refetch()]);
  };

  return {
    loading: maxFeeQuery.isLoading || protocolFeeQuery.isLoading,
    maxHostFeePercent,
    protocolFeePercent,
    maxTotalFeeRateE18,
    protocolFeeRateE18,
    refetch,
  };
}
