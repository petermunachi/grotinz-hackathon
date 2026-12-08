/* eslint-disable no-console */
import { useEffect, useState } from "react";
import { getBasename } from "lib/basenameUtils";
import { getNetworkTypeFromChainId,SUPPORTED_NETWORKS } from "lib/helperProvider";
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { useAccount } from "wagmi";

export const useUsername = () => {
  const { address, chain } = useAccount();
  const [username, setUsername] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsername = async () => {
      if (!address || !chain) {
        setUsername(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const networkType = getNetworkTypeFromChainId(chain.id);
        
        if (networkType === SUPPORTED_NETWORKS.ETHEREUM) {
          // Fetch ENS name for Ethereum
          const client = createPublicClient({
            chain: mainnet,
            transport: http(),
          });
          
          const ensName = await client.getEnsName({ address });
          if (ensName) {
            setUsername(ensName);
            return;
          }
        } else if (networkType === SUPPORTED_NETWORKS.BASE) {
          const basename = await getBasename(address, networkType);
          if (basename) {
            setUsername(basename);
            return;
          }
        }

        // Fallback to shortened address if no name found
        setUsername(`${address.slice(0, 6)}...${address.slice(-4)}`);
      } catch (err) {
        console.error("Error fetching username:", err);
        setError("Failed to fetch username");
        // Fallback to shortened address on error
        setUsername(`${address.slice(0, 6)}...${address.slice(-4)}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsername();
  }, [address, chain]);

  return {
    username,
    isLoading,
    error,
  };
};
