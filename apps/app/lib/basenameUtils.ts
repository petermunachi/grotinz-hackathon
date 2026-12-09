import {
  Address,
  ContractFunctionParameters,
  createPublicClient,
  encodePacked,
  http,
  keccak256,
  namehash,
} from "viem";
import { mainnet } from "viem/chains";
import L2ResolverAbi from "./abis/L2ResolverAbi";
import HelperProvider, { SUPPORTED_NETWORKS } from "./helperProvider";

export type Basename = `${string}.base.eth`;

export const getL2ResolverAddress = (networkType: SUPPORTED_NETWORKS) => {
  if (networkType === SUPPORTED_NETWORKS.BASE) {
    return "0xC6d566A56A1aFf6508b41f6c90ff131615583BCD";
  }
  return '0x6533C94869D28fAA8dF77cc63f9e2b2D6Cf77eBA';
};

export enum BasenameTextRecordKeys {
  Description = "description",
  Keywords = "keywords",
  Url = "url",
  Email = "email",
  Phone = "phone",
  Github = "com.github",
  Twitter = "com.twitter",
  Farcaster = "xyz.farcaster",
  Lens = "xyz.lens",
  Telegram = "org.telegram",
  Discord = "com.discord",
  Avatar = "avatar",
}

export const textRecordsKeysEnabled = [
  BasenameTextRecordKeys.Description,
  BasenameTextRecordKeys.Keywords,
  BasenameTextRecordKeys.Url,
  BasenameTextRecordKeys.Github,
  BasenameTextRecordKeys.Email,
  BasenameTextRecordKeys.Phone,
  BasenameTextRecordKeys.Twitter,
  BasenameTextRecordKeys.Farcaster,
  BasenameTextRecordKeys.Lens,
  BasenameTextRecordKeys.Telegram,
  BasenameTextRecordKeys.Discord,
  BasenameTextRecordKeys.Avatar,
];

const getBaseClient = (networkType: SUPPORTED_NETWORKS) => {
  const baseClient: any = createPublicClient({
    chain: HelperProvider.getChains(networkType),
    transport: http(HelperProvider.getChains(networkType).rpcUrls.default.http[0]),
  });
  return baseClient;
}

export async function getBasenameAvatar(basename: Basename, networkType: SUPPORTED_NETWORKS) {
  const baseClient = getBaseClient(networkType);
  const avatar = await baseClient.getEnsAvatar({
    name: basename,
    universalResolverAddress: getL2ResolverAddress(networkType),
  });

  return avatar;
}

export function buildBasenameTextRecordContract(
  basename: Basename,
  key: any,
  networkType: SUPPORTED_NETWORKS
): ContractFunctionParameters {
  return {
    abi: L2ResolverAbi,
    address: getL2ResolverAddress(networkType),
    args: [namehash(basename), key],
    functionName: "text",
  } as any;
}

// Get a single TextRecord
export async function getBasenameTextRecord(
  basename: Basename,
  key: BasenameTextRecordKeys,
  networkType: SUPPORTED_NETWORKS
) {
  try {
    const baseClient = getBaseClient(networkType);

    const contractParameters = buildBasenameTextRecordContract(basename, key, networkType);
    const textRecord = await baseClient.readContract(contractParameters);
    return textRecord as string;
  } catch (error) { }
}

// Get a all TextRecords
export async function getBasenameTextRecords(basename: Basename, networkType: SUPPORTED_NETWORKS) {
  try {
    const readContracts: ContractFunctionParameters[] =
      textRecordsKeysEnabled.map((key) =>
        buildBasenameTextRecordContract(basename, key, networkType)
      );
    const baseClient = getBaseClient(networkType);

    const textRecords = await baseClient.multicall({
      contracts: readContracts,
    });

    return textRecords;
  } catch (error) { }
}

/**
 * Convert an chainId to a coinType hex for reverse chain resolution
 */
export const convertChainIdToCoinType = (chainId: number): string => {
  // L1 resolvers to addr
  if (chainId === mainnet.id) {
    return "addr";
  }

  const cointype = (0x80000000 | chainId) >>> 0;
  return cointype.toString(16).toLocaleUpperCase();
};

/**
 * Convert an address to a reverse node for ENS resolution
 */
export const convertReverseNodeToBytes = (
  address: Address,
  chainId: number
) => {
  const addressFormatted = address.toLocaleLowerCase() as Address;
  const addressNode = keccak256(addressFormatted.substring(2) as Address);
  const chainCoinType = convertChainIdToCoinType(chainId);
  const baseReverseNode = namehash(
    `${chainCoinType.toLocaleUpperCase()}.reverse`
  );
  const addressReverseNode = keccak256(
    encodePacked(["bytes32", "bytes32"], [baseReverseNode, addressNode])
  );
  return addressReverseNode;
};

export async function getBasename(address: Address, networkType: SUPPORTED_NETWORKS) {
  try {
    const baseClient = getBaseClient(networkType);
    const chainId = HelperProvider.getChains(networkType).id;
    
    const addressReverseNode = convertReverseNodeToBytes(address, chainId);
    const resolverAddress = getL2ResolverAddress(networkType);
    const basename = await baseClient.readContract({
      abi: L2ResolverAbi,
      address: resolverAddress,
      functionName: "name",
      args: [addressReverseNode],
    });
    
    if (basename) {
      return basename as Basename;
    }
  } catch (error) {
    console.error("Error in getBasename:", error);
  }
}
