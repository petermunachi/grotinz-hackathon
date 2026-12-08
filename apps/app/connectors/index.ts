import { metaMask } from "@wagmi/connectors/metaMask";
import { walletConnect } from "@wagmi/connectors/walletConnect";
import networkConfig from "config/networkConfig";
import { arcTestnet } from "utils/chains";
import { createConfig, http } from "wagmi";
import { localhost, polygon } from "wagmi/chains";

const defaultLocale = process.env.NEXT_PUBLIC_DEFAULT_LOCALE || "en";
const appNames: Record<string, string> = {
  en: "Grotinz APP",
  kr: "Grotinz 예측 시장 앱",
};
const descriptions: Record<string, string> = {
  en: "Grotinz is a community deployed and maintained instance of the decentralized Grotinz protocol, hosted and served on the distributed, peer-to-peer file network Interplanetary File System (IPFS).",
  kr: "Grotinz는 분산형 Grotinz 프로토콜의 커뮤니티 배포 및 유지 관리 인스턴스로, IPFS(분산형 P2P 파일 네트워크)에 호스팅되어 제공됩니다.",
};

const appName = appNames[defaultLocale] || appNames.en;
const appDescription = descriptions[defaultLocale] || descriptions.en;
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const iconUrl = `${siteUrl}/imgs/grotinz-logo.png`;
const polygonRpcUrl =
  process.env.NEXT_PUBLIC_POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com";
const arcRpcUrl = process.env.NEXT_PUBLIC_ARC_RPC_URL || "https://rpc.testnet.arc.io";

const resolveActiveChain = () => {
  switch (networkConfig.networkId) {
    case 1337:
      return localhost;
    case 5042002:
      return arcTestnet;
    default:
      return polygon;
  }
};

const activeChain = resolveActiveChain();
const chains = [activeChain] as const;

type WagmiConfig = ReturnType<typeof createConfig>;

declare global {
  // eslint-disable-next-line no-var
  var __wagmiConfig: WagmiConfig | undefined;
  // eslint-disable-next-line no-var
  var __wagmiConfigNetworkId: number | undefined;
}

const createWagmiConfig = (): WagmiConfig =>
  createConfig({
    chains,
    connectors: [
      metaMask({
        dappMetadata: {
          name: appName,
          url: siteUrl,
          iconUrl,
        },
      }),
      walletConnect({
        projectId: String(process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID),
        metadata: {
          name: appName,
          description: appDescription,
          url: siteUrl,
          icons: [iconUrl],
        },
      }),
    ],
    transports: {
      [polygon.id]: http(polygonRpcUrl),
      [localhost.id]: http("http://127.0.0.1:8545"),
      [arcTestnet.id]: http(arcRpcUrl),
    },
  });

// Rebuild if NETWORK_ID changed (avoids stale polygon-only config after switching to ARC).
if (
  !globalThis.__wagmiConfig ||
  globalThis.__wagmiConfigNetworkId !== networkConfig.networkId
) {
  globalThis.__wagmiConfig = createWagmiConfig();
  globalThis.__wagmiConfigNetworkId = networkConfig.networkId;
}

export const config = globalThis.__wagmiConfig;

export default config;
