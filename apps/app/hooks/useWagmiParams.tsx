import { useCallback, useMemo } from "react";
import wagmiConfig from "connectors";
import type { ContractFunctionParameters } from "viem";
import { useAccount, useCapabilities, useSendCalls, useWriteContract } from "wagmi";
import { waitForCallsStatus, type WriteContractParameters } from "wagmi/actions";

/**
 * Custom hook to get wagmi parameters for gasless transactions
 * Automatically detects Coinbase Wallet on Base chains and returns the necessary params
 */
export const useWagmiParams = () => {
  const { address, chain, connector } = useAccount();

  const { data: availableCapabilities } = useCapabilities({
    account: address,
  });

  const { writeContractAsync } = useWriteContract();
  const { sendCallsAsync } = useSendCalls();

  const paymasterCapability = useMemo(() => {
    if (!availableCapabilities || !chain?.id) return undefined;
    const capabilitiesForChain = availableCapabilities[chain.id];
    const paymasterUrl = process.env.NEXT_PUBLIC_PAYMASTER_URL;
    if (
      capabilitiesForChain?.["paymasterService"] &&
      capabilitiesForChain["paymasterService"].supported &&
      paymasterUrl
    ) {
      return {
        paymasterService: {
          url: paymasterUrl,
        },
      };
    }
    return undefined;
  }, [availableCapabilities, chain?.id]);

  const shouldUsePaymaster = useMemo(() => {
    if (!connector?.name || !chain?.id) return false;
    if (connector.name !== "Coinbase Wallet") return false;
    if (!(chain.id === 8453 || chain.id === 84532)) return false;
    return !!paymasterCapability?.paymasterService?.url;
  }, [connector?.name, chain?.id, paymasterCapability?.paymasterService?.url]);

  const enhancedWriteContractAsync = useCallback(
    async (params: WriteContractParameters & { capabilities?: any }) => {
      if (!shouldUsePaymaster) {
        return writeContractAsync(params as any);
      }

      const {
        capabilities: overrideCapabilities,
        address,
        abi,
        functionName,
        args,
        value,
        ...rest
      } = params as WriteContractParameters & { capabilities?: any };

      const contractCall = {
        address,
        abi,
        functionName,
        args,
        value,
        to: address as `0x${string}`,
        ...rest,
      } as unknown as ContractFunctionParameters & { to: `0x${string}` };
      const capabilitiesToUse = overrideCapabilities ?? paymasterCapability;

      try {
        const response = await sendCallsAsync({
          calls: [contractCall],
          capabilities: capabilitiesToUse,
          chainId: chain?.id,
          connector: connector ?? undefined,
        });

        const callId = typeof response === "string" ? response : response?.id;

        if (!callId) {
          throw new Error("Failed to obtain call identifier from sendCalls response");
        }

        const status = await waitForCallsStatus(wagmiConfig, {
          id: callId,
          connector: connector ?? undefined,
        });

        const receiptHash = status.receipts?.[0]?.transactionHash;

        if (!receiptHash) {
          throw new Error("Failed to resolve transaction hash from calls status");
        }

        return receiptHash as `0x${string}`;
      } catch (error: any) {
        const message = (error?.message || "") as string;

        if (
          message.includes("MethodNotFound") ||
          message.includes("MethodNotSupported") ||
          message.includes("wallet_sendCalls")
        ) {
          return writeContractAsync(params as any);
        }

        throw error;
      }
    },
    [shouldUsePaymaster, writeContractAsync, sendCallsAsync, chain?.id, paymasterCapability, connector]
  );

  return useMemo(
    () => ({
      connectorName: connector?.name,
      chainId: chain?.id,
      writeContractAsync: enhancedWriteContractAsync,
      capabilities: shouldUsePaymaster ? paymasterCapability : undefined,
      isPaymasterRequest: shouldUsePaymaster,
    }),
    [connector?.name, chain?.id, enhancedWriteContractAsync, shouldUsePaymaster, paymasterCapability]
  );
};

