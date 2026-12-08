import { arcTestnet as viemArcTestnet } from "viem/chains";
import { baseSepolia, localhost, polygon, polygonMumbai } from "wagmi/chains";

import { convertNumToHexdecimal } from "./helpers";
import { NATIVE_TOKEN } from "./nativeAsset";

const ARC_RPC_URL = process.env.NEXT_PUBLIC_ARC_RPC_URL || "https://rpc.testnet.arc.io";

export const MON = {
  name: "Monad",
  symbol: "MON",
  decimals: 18,
};

export const STT = {
  name: "Somnia",
  symbol: "STT",
  decimals: 18,
};

export const ETH = {
  name: "Ether",
  symbol: "ETH",
  decimals: 18,
};

export const USDC_NATIVE = {
  name: "USDC",
  symbol: "USDC",
  decimals: 18,
};

export const MATIC = {
  name: "Matic",
  symbol: "MATIC",
  decimals: 18,
};

export const WMATIC = {
  name: "WMatic",
  symbol: "WMatic",
  address: "0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270", //Wrapped Matic Address on Polygon Mainnet
  decimals: 18,
};

export const USDT = {
  name: "USDT",
  symbol: "USDT",
  address: "0xc2132d05d31c914a87c6611c10748aeb04b58e8f", // (PoS) Tether USD Address on Polygon Mainnet
  decimals: 6,
};

export const WMON = {
  name: "WMON",
  symbol: "WMON",
  address: "0x760AfE86e5de5fa0Ee542fc7B7B713e1c5425701", // (PoS) Wrapped Monad Address
  decimals: 18,
};

export const DOGYDRONE = {
  name: "Dog and the Drone",
  symbol: "WMON",
  address: "0xe3d3126e0f3600514579ADE711587B8E94c08b30", // (PoS) Wrapped Monad Address
  decimals: 18,
};

export interface BasicChainInformation {
  rpcUrls: string[];
  chainName: string;
}

export interface ExtendedChainInformation extends BasicChainInformation {
  nativeCurrency: any;
  blockExplorerUrls: string[];
  usdcAddress: string;
  id: number;
  chain: any;
  chainId: number;
  unsupported: boolean;
}
export type SupportedWalletsT =
  | "metaMaskSDK"
  | "walletConnect"

export enum SupportedStateWalletEnum {
  METAMASK = "MetaMask",
  WALLET_CONNECT = "WalletConnect",
  COINBASE_WALLET = "Coinbase Wallet",
  NETWORK = "Network",
  GNOSIS_SAFE = "GnosisSafe",
  MAGIC_LINK = "Magic",
}

export const urlArr = {
  [80001]: "https://rpc-mumbai.maticvigil.com",
  [137]: "https://polygon-rpc.com",
  [1337]: "http://localhost:8545",
  [5042002]: ARC_RPC_URL,
};

/** Official viem Arc Testnet; RPC may be overridden via env in wagmi transports. */
export const arcTestnet = {
  ...viemArcTestnet,
  rpcUrls: {
    ...viemArcTestnet.rpcUrls,
    default: { http: [ARC_RPC_URL] },
  },
};

export const addNetwork = async (id: number) => {
  let networkData;

  if (id == 137) {
    networkData = [
      {
        chainId: `0x${convertNumToHexdecimal(137)}`,
        chainName: "Polygon Mainnet",
        rpcUrls: ["https://polygon-rpc.com"],
        nativeCurrency: {
          name: "MATIC COIN",
          symbol: "MATIC",
          decimals: 18,
        },
        blockExplorerUrls: ["https://polygonscan.com/"],
      },
    ];
  } else if (id === 5042002) {
    networkData = [
      {
        chainId: `0x${convertNumToHexdecimal(5042002)}`,
        chainName: "ARC Testnet",
        rpcUrls: [ARC_RPC_URL],
        nativeCurrency: {
          name: "USDC",
          symbol: "USDC",
          decimals: 18,
        },
        blockExplorerUrls: ["https://explorer.testnet.arc.io"],
      },
    ];
  } else {
    networkData = [
      {
        chainId: `0x${convertNumToHexdecimal(80001)}`,
        chainName: "Mumbai Testnet",
        rpcUrls: ["https://rpc-mumbai.maticvigil.com"],
        nativeCurrency: {
          name: "MATIC COIN",
          symbol: "MATIC",
          decimals: 18,
        },
        blockExplorerUrls: ["https://mumbai.polygonscan.com/"],
      },
    ];
  }

  // @ts-ignore
  if (typeof window.ethereum !== "undefined") {
    // @ts-ignore
    window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: networkData,
    });
  }
};

export const monadTestnet = {
  id: 10143,
  name: "Monad Testnet",
  network: "Monad Testnet",
  nativeCurrency: { name: "Monad", symbol: "MON", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://testnet-rpc.monad.xyz"] },
    public: { http: ["https://testnet-rpc.monad.xyz"] },
  },
  blockExplorers: {
    default: {
      name: "Monad Explorer",
      url: "https://testnet.monadexplorer.com",
    },
  },
  testnet: true,
};

export const somniaTestnet = {
  id: 50312,
  name: "Somnia Testnet",
  network: "Somnia Testnet",
  nativeCurrency: { name: "Somnia", symbol: "STT", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://rpc.ankr.com/somnia_testnet/6e3fd81558cf77b928b06b38e9409b4677b637118114e83364486294d5ff4811"] },
    public: { http: ["https://rpc.ankr.com/somnia_testnet/6e3fd81558cf77b928b06b38e9409b4677b637118114e83364486294d5ff4811"] },
  },
  blockExplorers: {
    default: {
      name: "Somnia Explorer",
      url: "https://shannon-explorer.somnia.network",
    },
  },
  testnet: true,
};

export const kaiaTestnet = {
  id: 1001,
  name: "Kaia Testnet",
  network: "Kaia Testnet",
  nativeCurrency: { name: "Kaia", symbol: "KAIA", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://public-en-kairos.node.kaia.io"] },
    public: { http: ["https://public-en-kairos.node.kaia.io"] },
  },
  blockExplorers: {
    default: {
      name: "Kaia Explorer",
      url: "https://kairos.kaiascan.io",
    },
  },
  testnet: true,
};

export const base = {
  id: 8453,
  name: "Base Mainnet",
  network: "Base",
  nativeCurrency: {
    name: "Ether",
    symbol: "ETH",
    decimals: 18,
  },
  rpcUrls: {
    alchemy: {
      http: ["https://base-mainnet.g.alchemy.com/v2"],
      webSocket: ["wss://base-mainnet.g.alchemy.com/v2"],
    },
    infura: {
      http: ["https://base-mainnet.infura.io/v3"],
      webSocket: ["wss://base-mainnet.infura.io/ws/v3"],
    },
    default: {
      http: ["https://mainnet.base.org"],
    },
    public: {
      http: ["https://mainnet.base.org"],
    },
  },
  blockExplorers: {
    basescan: {
      name: "Basescan",
      url: "https://basescan.org",
    },
    default: {
      name: "Basescan",
      url: "https://basescan.org",
    },
  },
  contracts: {
    multicall3: {
      address: "0xca11bde05977b3631167028862be2a173976ca11",
      blockCreated: 5022,
    },
  },
} as const;

export const CHAINS: { [chainId: number]: ExtendedChainInformation } = {
  1001: {
    id: 1001,
    chain: kaiaTestnet,
    unsupported: false,
    chainId: 1001,
    chainName: "Kaia Testnet",
    nativeCurrency: STT,
    rpcUrls: ["https://public-en-kairos.node.kaia.io"],
    blockExplorerUrls: ["https://kairos.kaiascan.io/"],
    usdcAddress: "0x49e4DF7D99DcF089DCA656D6FE09c2c57Fb07EA1",
  },
  50312: {
    id: 50312,
    chain: somniaTestnet,
    unsupported: false,
    chainId: 50312,
    chainName: "Somnia Testnet",
    nativeCurrency: STT,
    rpcUrls: ["https://rpc.ankr.com/somnia_testnet/6e3fd81558cf77b928b06b38e9409b4677b637118114e83364486294d5ff4811"],
    blockExplorerUrls: ["https://shannon-explorer.somnia.network/"],
    usdcAddress: "0xF81578FbD425e4Ae7ACCcb446CEb5e428F613D71",
  },
  10143: {
    id: 10143,
    chain: monadTestnet,
    unsupported: false,
    chainId: 10143,
    chainName: "Monad Testnet",
    nativeCurrency: MON,
    rpcUrls: ["https://testnet-rpc.monad.xyz"],
    blockExplorerUrls: ["https://testnet.monadexplorer.com/"],
    usdcAddress: "0xD1CcA5820a9E73cb834712A242c02128a16c198B",
  },
  8453: {
    id: 8453,
    chain: base,
    unsupported: false,
    chainId: 8453,
    chainName: "Base Mainnet",
    nativeCurrency: ETH,
    rpcUrls: ["https://mainnet.base.org"],
    blockExplorerUrls: ["https://basescan.org/"],
    usdcAddress: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  },
  // Polygon
  137: {
    id: 137,
    chain: polygon,
    unsupported: false,
    chainId: 137,
    chainName: "Polygon Mainnet",
    nativeCurrency: MATIC,
    rpcUrls: ["https://polygon-rpc.com"],
    blockExplorerUrls: ["https://polygonscan.com/"],
    usdcAddress: "0x2791bca1f2de4661ed88a30c99a7a9449aa84174",
  },
  80001: {
    id: 80001,
    chain: polygonMumbai,
    unsupported: false,
    chainId: 80001,
    chainName: "Polygon Mumbai",
    nativeCurrency: MATIC,
    usdcAddress: "0xfef7ac1dd578053063184d59663291b90e541776",
    rpcUrls: ["https://rpc-mumbai.maticvigil.com"],
    blockExplorerUrls: ["https://mumbai.polygonscan.com/"],
  },
  1337: {
    chainName: "Hardhat",
    chain: localhost,
    nativeCurrency: ETH,
    usdcAddress: "0x5fbdb2315678afecb367f032d93f642f64180aa3",
    id: 1337,
    unsupported: true,
    chainId: 1337,
    rpcUrls: ["http://ganache-cli:8545"],
    blockExplorerUrls: [""],
  },
  5042002: {
    id: 5042002,
    chain: arcTestnet,
    unsupported: false,
    chainId: 5042002,
    chainName: "ARC Testnet",
    nativeCurrency: USDC_NATIVE,
    rpcUrls: [ARC_RPC_URL],
    blockExplorerUrls: ["https://explorer.testnet.arc.io"],
    // Native Arc USDC sentinel. Override with ARC_USDC_ADDRESS for an ERC-20 market.
    usdcAddress: process.env.ARC_USDC_ADDRESS || NATIVE_TOKEN,
  },
  84532: {
    id: 84532,
    chain: baseSepolia,
    unsupported: false,
    chainId: 84532,
    chainName: "Base Sepolia",
    nativeCurrency: ETH,
    rpcUrls: ["https://sepolia.base.org"],
    blockExplorerUrls: ["https://sepolia.basescan.org/"],
    usdcAddress: "0x9Eb95aF28ea2279F36112Fab158166C65aE9c205",
  },
};

export const CUSTOM_URLS: { [chainId: number]: string[] } = Object.keys(CHAINS).reduce<{ [chainId: number]: string[] }>(
  (accumulator, chainId) => {
    const validURLs: string[] = CHAINS[Number(chainId)].rpcUrls;

    if (validURLs.length) {
      accumulator[Number(chainId)] = validURLs;
    }

    return accumulator;
  },
  {}
);
