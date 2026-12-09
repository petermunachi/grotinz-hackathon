import { base, mainnet } from "viem/chains";

export enum SUPPORTED_NETWORKS {
  ETHEREUM = "ethereum",
  BASE = "base",
}

export const getChains = (networkType: SUPPORTED_NETWORKS) => {
  switch (networkType) {
    case SUPPORTED_NETWORKS.ETHEREUM:
      return mainnet;
    case SUPPORTED_NETWORKS.BASE:
      return base;
    default:
      return mainnet;
  }
};

export const getNetworkTypeFromChainId = (chainId: number): SUPPORTED_NETWORKS => {
  switch (chainId) {
    case mainnet.id:
      return SUPPORTED_NETWORKS.ETHEREUM;
    case base.id:
      return SUPPORTED_NETWORKS.BASE;
    default:
      return SUPPORTED_NETWORKS.ETHEREUM;
  }
};

export default {
  SUPPORTED_NETWORKS,
  getChains,
  getNetworkTypeFromChainId,
};
