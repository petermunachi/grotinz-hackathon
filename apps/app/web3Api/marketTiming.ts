import networkConfig from "config/networkConfig";
import { ethers } from "ethers";
import { MarketOperationsManager__factory } from "lib/contracts";
import { VirtualMarketStateEnum } from "lib/graph";

import { VirtualMarketI } from "components/shared/Types.type";

let cachedPlatformReadProvider: ethers.providers.JsonRpcProvider | null = null;

function getPlatformReadProvider(): ethers.providers.JsonRpcProvider {
  if (!cachedPlatformReadProvider) {
    cachedPlatformReadProvider = new ethers.providers.JsonRpcProvider(
      networkConfig.polygonRpcUrl,
      networkConfig.networkId,
    );
  }
  return cachedPlatformReadProvider;
}

/** On-chain resolution deadline for a VM (seconds since epoch). */
export async function readMarketChallengeDeadline(vmId: string): Promise<number | null> {
  const mom = MarketOperationsManager__factory.connect(
    networkConfig.platformContractAddress,
    getPlatformReadProvider(),
  );
  const resolution = await mom.resolutions(vmId);
  const deadline = Number(resolution.tResultChallengeMax);
  return deadline > 0 ? deadline : null;
}

/**
 * Replace subgraph challenge deadline with the value stored on-chain.
 * Fixes markets indexed before the subgraph read on-chain `resolutions(vmId)`.
 */
export async function enrichVirtualMarketTimingFromChain(
  vf: VirtualMarketI,
): Promise<VirtualMarketI> {
  if (vf.state !== VirtualMarketStateEnum.Active_ResultSet) {
    return vf;
  }

  try {
    const onChainDeadline = await readMarketChallengeDeadline(vf.intId);
    if (onChainDeadline !== null && String(onChainDeadline) !== vf.tResultChallengeMax) {
      return { ...vf, tResultChallengeMax: String(onChainDeadline) };
    }
  } catch {
    // Keep subgraph value when RPC read fails.
  }

  return vf;
}
