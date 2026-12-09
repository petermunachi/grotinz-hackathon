import {
  ConsolationVault__factory,
  EmissionController__factory,
  FeeRouter__factory,
  MarketOperationsManager__factory,
  MarketReferralModule__factory,
  NaviBuyback__factory,
  NaviCreatorLockVault__factory,
  NAVIToken__factory,
} from "@grotinz/contracts/contracts";
import networkConfig from "config/networkConfig";
import { BigNumber, Contract, ethers, Signer } from "ethers";
import { BUYBACK_SKIP_LABELS, getBuybackSkipDescription, getBuybackSkipLabel } from "utils/naviFormat";
import { type WriteContractParameters } from "wagmi/actions";

import { WagmiParams } from "./tokenContract";

type ContractCaller = ethers.providers.Provider | Signer;

const UNISWAP_V3_FACTORY_BY_NETWORK: Record<number, string> = {
  137: "0x1F98431c8aD98523631AE4a59f267346ea31F984",
};

const DEFAULT_NAVI_USDC_POOL_FEE = 3000;

export type SwapAdapterKind = "uniswap" | "mock" | "unknown";

type SwapAdapterConfig = {
  adapterKind: SwapAdapterKind;
  twapSeconds: number | null;
  poolAddress: string | null;
};

let cachedNaviReadProvider: ethers.providers.JsonRpcProvider | null = null;

function parseContractUint(value: unknown): number | null {
  if (value == null) {
    return null;
  }
  if (typeof value === "bigint") {
    return Number(value);
  }
  if (ethers.BigNumber.isBigNumber(value)) {
    return value.toNumber();
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Stable JSON-RPC provider for NAVI admin read calls (avoids wallet transport quirks). */
export function getNaviReadProvider(): ethers.providers.JsonRpcProvider {
  if (!cachedNaviReadProvider) {
    cachedNaviReadProvider = new ethers.providers.JsonRpcProvider(
      networkConfig.polygonRpcUrl,
      networkConfig.networkId
    );
  }
  return cachedNaviReadProvider;
}

async function readUniswapV3PoolFromFactory(
  caller: ContractCaller,
  usdcAddress: string,
  naviAddress: string,
  fee: number,
  networkId: number
): Promise<string | null> {
  const factoryAddress = UNISWAP_V3_FACTORY_BY_NETWORK[networkId];
  if (!factoryAddress) {
    return null;
  }

  const factory = new Contract(
    factoryAddress,
    ["function getPool(address,address,uint24) view returns (address)"],
    caller
  );

  const token0 =
    usdcAddress.toLowerCase() < naviAddress.toLowerCase() ? usdcAddress : naviAddress;
  const token1 = token0 === usdcAddress ? naviAddress : usdcAddress;
  const pool: string = await factory.getPool(token0, token1, fee);
  return pool === ethers.constants.AddressZero ? null : pool;
}

async function readSwapAdapterConfig(
  caller: ContractCaller,
  swapAddress: string,
  usdcAddress: string,
  naviTokenAddress: string,
  networkId: number
): Promise<SwapAdapterConfig> {
  if (!swapAddress || swapAddress === ethers.constants.AddressZero) {
    return { adapterKind: "unknown", twapSeconds: null, poolAddress: null };
  }

  const swap = new Contract(
    swapAddress,
    [
      "function twapSeconds() view returns (uint32)",
      "function pool() view returns (address)",
      "function poolFee() view returns (uint24)",
    ],
    caller
  );

  let adapterKind: SwapAdapterKind = "unknown";
  let twapSeconds: number | null = null;
  let poolAddress: string | null = null;
  let poolFee = DEFAULT_NAVI_USDC_POOL_FEE;

  const twapIface = new ethers.utils.Interface(["function twapSeconds() view returns (uint32)"]);
  try {
    const twapRaw = await caller.call({
      to: swapAddress,
      data: twapIface.encodeFunctionData("twapSeconds"),
    });
    if (twapRaw && twapRaw !== "0x") {
      const [value] = twapIface.decodeFunctionResult("twapSeconds", twapRaw);
      twapSeconds = parseContractUint(value);
      if (twapSeconds != null) {
        adapterKind = "uniswap";
      }
    }
  } catch {
    // adapter may not expose twapSeconds (mock or legacy)
  }

  if (adapterKind === "unknown") {
    const mockIface = new ethers.utils.Interface(["function twapMultiplierBps() view returns (uint256)"]);
    try {
      const mockRaw = await caller.call({
        to: swapAddress,
        data: mockIface.encodeFunctionData("twapMultiplierBps"),
      });
      if (mockRaw && mockRaw !== "0x") {
        adapterKind = "mock";
      }
    } catch {
      // not a mock adapter
    }
  }

  try {
    const pool = await swap.pool();
    if (pool !== ethers.constants.AddressZero) {
      poolAddress = pool;
    }
  } catch {
    // adapter may not expose pool (legacy mock)
  }

  try {
    poolFee = (await swap.poolFee()).toNumber();
  } catch {
    // use default fee tier for factory lookup
  }

  if (!poolAddress && adapterKind !== "mock") {
    poolAddress = await readUniswapV3PoolFromFactory(
      caller,
      usdcAddress,
      naviTokenAddress,
      poolFee,
      networkId
    );
  }

  return { adapterKind, twapSeconds, poolAddress };
}

async function readEmissionWeekDuration(
  emission: ReturnType<typeof EmissionController__factory.connect>
): Promise<number> {
  try {
    return (await emission.weekDuration()).toNumber();
  } catch {
    try {
      const caller = emission.provider ?? emission.signer;
      const polygonTest = new Contract(
        emission.address,
        ["function POLYGON_TEST_WEEK_DURATION() view returns (uint256)"],
        caller
      );
      return (await polygonTest.POLYGON_TEST_WEEK_DURATION()).toNumber();
    } catch {
      return (await emission.WEEK_DURATION()).toNumber();
    }
  }
}

export type BuybackTxOutcome =
  | { kind: "executed"; usdcIn: BigNumber; naviBurned: BigNumber }
  | { kind: "skipped"; reasonCode: number; reasonLabel: string }
  | { kind: "reverted" }
  | { kind: "unknown" };

export type BuybackPreflight = {
  usdcBalance: BigNumber;
  minClip: BigNumber;
  paused: boolean;
  ready: boolean;
  /** Human-readable blockers for the Execute button and status badge. */
  blockers: string[];
  /** On-chain quote/TWAP preview for the full USDC balance (when adapter is configured). */
  preview: {
    spotQuote: BigNumber | null;
    twapQuote: BigNumber | null;
    twapDeviationBps: number | null;
    predictedSkipReason: number | null;
    predictedSkipLabel: string | null;
  } | null;
};

export type CreatorLockPreflight = {
  requiresLock: boolean;
  lockAmount: BigNumber;
  freeMarketAllowance: BigNumber;
  marketsCreatedCount: BigNumber;
};

export type AdvanceWeekEligibility = {
  canAdvance: boolean;
  nextEligibleAt: number;
  weekDuration: number;
  preview: {
    week: number;
    weeklyMint: BigNumber;
    consolationAmount: BigNumber;
    reserveAmount: BigNumber;
  };
};

export type NaviProtocolConfig = {
  creatorLock: {
    lockAmount: BigNumber;
    freeMarketAllowance: BigNumber;
    vaultAddress: string;
  };
  emission: {
    currentWeek: number;
    weekDuration: number;
    startTimestamp: number;
    lastAdvancedAt: number;
    weekZeroEmission: BigNumber;
    consolationPool: string;
    protocolReserve: string;
  };
  consolation: {
    cliffDuration: number;
    releaseDuration: number;
    claimsEnabled: boolean;
    balance: BigNumber;
  };
  feeRouter: {
    address: string;
    opsShareBps: number;
    buybackShareBps: number;
    minNetPlatformShareBps: number;
    buybackUsdc: string;
    paymentTokenToUsdcSwap: string;
  } | null;
  buyback: {
    address: string;
    minClip: BigNumber;
    maxSlippageBps: number;
    twapMaxDeviationBps: number;
    minPoolLiquidity: BigNumber;
    paused: boolean;
    usdcBalance: BigNumber;
    usdcToNaviSwap: string;
    usdc: string;
    /** Detected swap adapter type (Uniswap V3 vs test mock). */
    adapterKind: SwapAdapterKind;
    /** Seconds for average-price window on the swap adapter. */
    twapSeconds: number | null;
    /** Uniswap V3 NAVIT/USDC pool used for buyback swaps. */
    poolAddress: string | null;
  };
  mom: {
    maxTotalFeeRateE18: BigNumber;
    platformFeeRateE18: BigNumber;
    challengeWindowSeconds: BigNumber;
    consolationVault: string;
    creatorLockVault: string;
    feeRouter: string;
  };
  referral: {
    bettorReferralFeePercentE18: BigNumber;
    creatorReferralFeePercentE18: BigNumber;
  };
  naviToken: {
    address: string;
    maxSupply: BigNumber;
    totalSupply: BigNumber;
  };
};

const shouldUseWagmi = (wagmiParams?: WagmiParams): boolean => {
  return !!(
    wagmiParams?.connectorName === "Coinbase Wallet" &&
    wagmiParams?.chainId &&
    (wagmiParams.chainId === 8453 || wagmiParams.chainId === 84532) &&
    wagmiParams.writeContractAsync &&
    wagmiParams.capabilities?.paymasterService?.url &&
    wagmiParams.isPaymasterRequest
  );
};

function assertNaviConfigured(): void {
  if (!networkConfig.naviEnabled) {
    throw new Error("NAVI is not enabled for this deployment");
  }
}

function requireNaviTokenAddress(): string {
  assertNaviConfigured();
  if (!networkConfig.naviTokenAddress) {
    throw new Error("NAVI_TOKEN_PROXY_ADDRESS is not configured");
  }
  return networkConfig.naviTokenAddress;
}

function requireCreatorLockVaultAddress(): string {
  assertNaviConfigured();
  if (!networkConfig.naviCreatorLockVaultAddress) {
    throw new Error("NAVI_CREATOR_LOCK_VAULT_PROXY_ADDRESS is not configured");
  }
  return networkConfig.naviCreatorLockVaultAddress;
}

function requireConsolationVaultAddress(): string {
  assertNaviConfigured();
  if (!networkConfig.naviConsolationVaultAddress) {
    throw new Error("NAVI_CONSOLATION_VAULT_PROXY_ADDRESS is not configured");
  }
  return networkConfig.naviConsolationVaultAddress;
}

function requireEmissionControllerAddress(): string {
  assertNaviConfigured();
  if (!networkConfig.naviEmissionControllerAddress) {
    throw new Error("NAVI_EMISSION_CONTROLLER_PROXY_ADDRESS is not configured");
  }
  return networkConfig.naviEmissionControllerAddress;
}

function requireBuybackAddress(): string {
  assertNaviConfigured();
  if (!networkConfig.naviBuybackAddress) {
    throw new Error("NAVI_BUYBACK_PROXY_ADDRESS is not configured");
  }
  return networkConfig.naviBuybackAddress;
}

async function sendContractTx(
  signer: Signer,
  address: string,
  abi: ethers.ContractInterface,
  functionName: string,
  args: unknown[],
  wagmiParams?: WagmiParams
): Promise<string | null> {
  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: address as `0x${string}`,
      abi: abi as WriteContractParameters["abi"],
      functionName,
      args,
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    return wagmiParams.writeContractAsync(params);
  }

  const contract = new Contract(address, abi, signer);
  const unsignedTrx = await contract.populateTransaction[functionName](...args);
  // @ts-ignore
  return signer.sendUncheckedTransaction(unsignedTrx);
}

export async function getNaviBalanceAndAllowance(
  signer: Signer,
  owner: string,
  vaultAddress?: string
): Promise<{ balance: BigNumber; allowance: BigNumber }> {
  const tokenAddress = requireNaviTokenAddress();
  const spender = vaultAddress ?? requireCreatorLockVaultAddress();
  const token = NAVIToken__factory.connect(tokenAddress, signer);

  const [balance, allowance] = await Promise.all([
    token.balanceOf(owner),
    token.allowance(owner, spender),
  ]);

  return { balance, allowance };
}

export async function getCreatorLockPreflight(creator: string, signer: Signer): Promise<CreatorLockPreflight> {
  const vaultAddress = requireCreatorLockVaultAddress();
  const vault = NaviCreatorLockVault__factory.connect(vaultAddress, signer);

  const [requiresLock, lockAmount, freeMarketAllowance, marketsCreatedCount] = await Promise.all([
    vault.requiresLock(creator),
    vault.lockAmount(),
    vault.freeMarketAllowance(),
    vault.marketsCreatedCount(creator),
  ]);

  return { requiresLock, lockAmount, freeMarketAllowance, marketsCreatedCount };
}

export async function approveNaviForLock(
  signer: Signer,
  amount: BigNumber,
  wagmiParams?: WagmiParams
): Promise<string | null> {
  const tokenAddress = requireNaviTokenAddress();
  const vaultAddress = requireCreatorLockVaultAddress();

  return sendContractTx(
    signer,
    tokenAddress,
    NAVIToken__factory.abi,
    "approve",
    [vaultAddress, amount],
    wagmiParams
  );
}

export async function previewOpenConsolation(
  vmId: BigNumber | string,
  tokenId: BigNumber | string,
  holder: string,
  caller?: ContractCaller,
): Promise<BigNumber> {
  const vaultAddress = requireConsolationVaultAddress();
  const vault = ConsolationVault__factory.connect(vaultAddress, caller ?? getNaviReadProvider());
  return vault.callStatic.previewOpenConsolation(vmId, tokenId, { from: holder });
}

export async function previewClaimConsolationForHolder(
  vmId: BigNumber | string,
  tokenId: BigNumber | string,
  holder: string,
  caller?: ContractCaller,
): Promise<BigNumber> {
  const vaultAddress = requireConsolationVaultAddress();
  const vault = ConsolationVault__factory.connect(vaultAddress, caller ?? getNaviReadProvider());
  return vault.callStatic.previewClaimConsolation(vmId, tokenId, { from: holder });
}

export async function previewClaimConsolation(
  vmId: BigNumber | string,
  tokenId: BigNumber | string,
  signer: Signer
): Promise<BigNumber> {
  return previewClaimConsolationForHolder(vmId, tokenId, await signer.getAddress(), signer);
}

export async function openConsolationGrant(
  signer: Signer,
  vmId: BigNumber | string,
  tokenIds: Array<BigNumber | string>,
  wagmiParams?: WagmiParams
): Promise<string | null> {
  const vaultAddress = requireConsolationVaultAddress();
  return sendContractTx(
    signer,
    vaultAddress,
    ConsolationVault__factory.abi,
    "openConsolationGrant",
    [vmId, tokenIds],
    wagmiParams
  );
}

export async function claimConsolation(
  signer: Signer,
  vmId: BigNumber | string,
  tokenIds: Array<BigNumber | string>,
  wagmiParams?: WagmiParams
): Promise<string | null> {
  const vaultAddress = requireConsolationVaultAddress();
  return sendContractTx(
    signer,
    vaultAddress,
    ConsolationVault__factory.abi,
    "claimConsolation",
    [vmId, tokenIds],
    wagmiParams
  );
}

export async function advanceWeek(signer: Signer, wagmiParams?: WagmiParams): Promise<string | null> {
  const controllerAddress = requireEmissionControllerAddress();
  return sendContractTx(
    signer,
    controllerAddress,
    EmissionController__factory.abi,
    "advanceWeek",
    [],
    wagmiParams
  );
}

export async function getAdvanceWeekEligibility(caller: ContractCaller): Promise<AdvanceWeekEligibility> {
  const controllerAddress = requireEmissionControllerAddress();
  const controller = EmissionController__factory.connect(controllerAddress, caller);
  const readProvider =
    "getBlock" in caller
      ? caller
      : "provider" in caller && caller.provider
        ? caller.provider
        : null;

  const [startTimestampBn, lastAdvancedAtBn, preview] = await Promise.all([
    controller.startTimestamp(),
    controller.lastAdvancedAt(),
    controller.previewNextWeek(),
  ]);
  const weekDuration = await readEmissionWeekDuration(controller);
  const startTimestamp = startTimestampBn.toNumber();
  const lastAdvancedAt = lastAdvancedAtBn.toNumber();
  const now = readProvider
    ? (await readProvider.getBlock("latest"))?.timestamp ?? Math.floor(Date.now() / 1000)
    : Math.floor(Date.now() / 1000);

  let nextEligibleAt: number;
  let canAdvance: boolean;

  if (preview.weeklyMint.isZero()) {
    canAdvance = false;
    nextEligibleAt = now;
  } else if (lastAdvancedAt === 0) {
    nextEligibleAt = startTimestamp;
    canAdvance = now >= startTimestamp;
  } else {
    nextEligibleAt = lastAdvancedAt + weekDuration;
    canAdvance = now >= nextEligibleAt;
  }

  return {
    canAdvance,
    nextEligibleAt,
    weekDuration,
    preview: {
      week: preview.week.toNumber(),
      weeklyMint: preview.weeklyMint,
      consolationAmount: preview.consolationAmount,
      reserveAmount: preview.reserveAmount,
    },
  };
}

export async function getBuybackPreflight(caller: ContractCaller): Promise<BuybackPreflight> {
  const buybackAddress = requireBuybackAddress();
  const buyback = NaviBuyback__factory.connect(buybackAddress, caller);

  const [
    usdcBalance,
    minClip,
    paused,
    twapMaxDeviationBps,
    minPoolLiquidity,
    usdcToNaviSwap,
  ] = await Promise.all([
    buyback.usdcBalance(),
    buyback.minClip(),
    buyback.paused(),
    buyback.twapMaxDeviationBps(),
    buyback.minPoolLiquidity(),
    buyback.usdcToNaviSwap(),
  ]);

  const blockers: string[] = [];
  if (paused) {
    blockers.push("Buybacks are paused.");
  }
  if (usdcBalance.lt(minClip)) {
    blockers.push("Not enough USDC on the buyback contract.");
  }
  if (usdcToNaviSwap === ethers.constants.AddressZero) {
    blockers.push("Swap is not set up.");
  }

  let preview: BuybackPreflight["preview"] = null;
  let predictedSkipReason: number | null = null;

  if (usdcToNaviSwap !== ethers.constants.AddressZero && !usdcBalance.isZero()) {
    try {
      const swap = new Contract(
        usdcToNaviSwap,
        [
          "function quoteUsdcToNavi(uint256 usdcIn) returns (uint256 naviOut)",
          "function twapUsdcToNavi(uint256 usdcIn) view returns (uint256 naviOut)",
          "function poolLiquidity() view returns (uint256)",
        ],
        caller
      );
      const [spotQuote, twapQuote, poolLiquidity] = await Promise.all([
        swap.callStatic.quoteUsdcToNavi(usdcBalance),
        swap.twapUsdcToNavi(usdcBalance),
        swap.poolLiquidity(),
      ]);

      const deviation = spotQuote.gt(twapQuote)
        ? spotQuote.sub(twapQuote)
        : twapQuote.sub(spotQuote);
      const twapDeviationBps = twapQuote.isZero()
        ? null
        : deviation.mul(10_000).div(twapQuote).toNumber();

      if (usdcBalance.lt(minClip)) {
        predictedSkipReason = 1;
      } else if (paused) {
        predictedSkipReason = 2;
      } else if (poolLiquidity.lt(minPoolLiquidity)) {
        predictedSkipReason = 4;
      } else if (
        twapDeviationBps !== null &&
        deviation.mul(10_000).gt(twapQuote.mul(twapMaxDeviationBps))
      ) {
        predictedSkipReason = 5;
      }

      if (predictedSkipReason !== null) {
        blockers.push(`Would skip: ${getBuybackSkipDescription(predictedSkipReason)}`);
      }

      preview = {
        spotQuote,
        twapQuote,
        twapDeviationBps,
        predictedSkipReason,
        predictedSkipLabel:
          predictedSkipReason !== null ? getBuybackSkipLabel(predictedSkipReason) : null,
      };
    } catch {
      preview = null;
    }
  }

  const canExecute =
    !paused &&
    usdcBalance.gte(minClip) &&
    usdcToNaviSwap !== ethers.constants.AddressZero &&
    predictedSkipReason === null;

  return {
    usdcBalance,
    minClip,
    paused,
    ready: canExecute,
    blockers,
    preview,
  };
}

export async function getNaviProtocolConfig(
  caller: ContractCaller = getNaviReadProvider()
): Promise<NaviProtocolConfig> {
  const momAddress = networkConfig.platformContractAddress;
  const referralAddress = networkConfig.platformReferralContractAddress;
  const tokenAddress = requireNaviTokenAddress();
  const creatorLockAddress = requireCreatorLockVaultAddress();
  const consolationAddress = requireConsolationVaultAddress();
  const emissionAddress = requireEmissionControllerAddress();
  const buybackAddress = requireBuybackAddress();

  const mom = MarketOperationsManager__factory.connect(momAddress, caller);
  const referral = MarketReferralModule__factory.connect(referralAddress, caller);
  const token = NAVIToken__factory.connect(tokenAddress, caller);
  const creatorLock = NaviCreatorLockVault__factory.connect(creatorLockAddress, caller);
  const consolation = ConsolationVault__factory.connect(consolationAddress, caller);
  const emission = EmissionController__factory.connect(emissionAddress, caller);
  const buyback = NaviBuyback__factory.connect(buybackAddress, caller);

  const [
    lockAmount,
    freeMarketAllowance,
    vestingConfig,
    claimsEnabled,
    consolationBalance,
    currentWeek,
    startTimestamp,
    lastAdvancedAt,
    weekZeroEmission,
    consolationPool,
    protocolReserve,
    buybackMinClip,
    buybackMaxSlippageBps,
    buybackTwapMaxDeviationBps,
    buybackMinPoolLiquidity,
    buybackPaused,
    buybackUsdcBalance,
    buybackUsdcToNaviSwap,
    buybackUsdc,
    maxTotalFeeRateE18,
    platformFeeRateE18,
    challengeWindowSeconds,
    momConsolationVault,
    momCreatorLockVault,
    momFeeRouter,
    bettorReferralFeePercentE18,
    creatorReferralFeePercentE18,
    maxSupply,
    totalSupply,
  ] = await Promise.all([
    creatorLock.lockAmount(),
    creatorLock.freeMarketAllowance(),
    consolation.vestingConfig(),
    consolation.claimsEnabled(),
    consolation.balance(),
    emission.currentWeek(),
    emission.startTimestamp(),
    emission.lastAdvancedAt(),
    emission.weekZeroEmission(),
    emission.consolationPool(),
    emission.protocolReserve(),
    buyback.minClip(),
    buyback.maxSlippageBps(),
    buyback.twapMaxDeviationBps(),
    buyback.minPoolLiquidity(),
    buyback.paused(),
    buyback.usdcBalance(),
    buyback.usdcToNaviSwap(),
    buyback.usdc(),
    mom.maxTotalFeeRate_e18(),
    mom.platformFeeRate_e18(),
    mom.CHALLENGE_WINDOW_DURATION(),
    mom.consolationVault(),
    mom.creatorLockVault(),
    mom.feeRouter(),
    referral.bettorReferralFeePercent(),
    referral.creatorReferralFeePercent(),
    token.maxSupply(),
    token.totalSupply(),
  ]);

  const [weekDuration, swapAdapterConfig] = await Promise.all([
    readEmissionWeekDuration(emission),
    readSwapAdapterConfig(
      caller,
      buybackUsdcToNaviSwap,
      buybackUsdc,
      tokenAddress,
      networkConfig.networkId
    ),
  ]);

  let feeRouterConfig: NaviProtocolConfig["feeRouter"] = null;
  if (momFeeRouter !== ethers.constants.AddressZero) {
    const feeRouter = FeeRouter__factory.connect(momFeeRouter, caller);
    const [opsShareBps, buybackShareBps, minNetPlatformShareBps, routerBuybackUsdc, paymentTokenToUsdcSwap] =
      await Promise.all([
        feeRouter.opsShareBps(),
        feeRouter.buybackShareBps(),
        feeRouter.minNetPlatformShareBps(),
        feeRouter.buybackUsdc(),
        feeRouter.paymentTokenToUsdcSwap(),
      ]);
    feeRouterConfig = {
      address: momFeeRouter,
      opsShareBps,
      buybackShareBps,
      minNetPlatformShareBps,
      buybackUsdc: routerBuybackUsdc,
      paymentTokenToUsdcSwap,
    };
  }

  return {
    creatorLock: {
      lockAmount,
      freeMarketAllowance,
      vaultAddress: creatorLockAddress,
    },
    emission: {
      currentWeek: currentWeek.toNumber(),
      weekDuration,
      startTimestamp: startTimestamp.toNumber(),
      lastAdvancedAt: lastAdvancedAt.toNumber(),
      weekZeroEmission,
      consolationPool,
      protocolReserve,
    },
    consolation: {
      cliffDuration: (vestingConfig.cliffDuration as BigNumber).toNumber(),
      releaseDuration: (vestingConfig.releaseDuration as BigNumber).toNumber(),
      claimsEnabled,
      balance: consolationBalance,
    },
    feeRouter: feeRouterConfig,
    buyback: {
      address: buybackAddress,
      minClip: buybackMinClip,
      maxSlippageBps: Number(buybackMaxSlippageBps),
      twapMaxDeviationBps: Number(buybackTwapMaxDeviationBps),
      minPoolLiquidity: buybackMinPoolLiquidity,
      paused: buybackPaused,
      usdcBalance: buybackUsdcBalance,
      usdcToNaviSwap: buybackUsdcToNaviSwap,
      usdc: buybackUsdc,
      adapterKind: swapAdapterConfig.adapterKind,
      twapSeconds: swapAdapterConfig.twapSeconds,
      poolAddress: swapAdapterConfig.poolAddress,
    },
    mom: {
      maxTotalFeeRateE18,
      platformFeeRateE18,
      challengeWindowSeconds,
      consolationVault: momConsolationVault,
      creatorLockVault: momCreatorLockVault,
      feeRouter: momFeeRouter,
    },
    referral: {
      bettorReferralFeePercentE18,
      creatorReferralFeePercentE18,
    },
    naviToken: {
      address: tokenAddress,
      maxSupply,
      totalSupply,
    },
  };
}

export function parseBuybackReceipt(
  receipt: ethers.providers.TransactionReceipt,
  buybackAddress?: string
): BuybackTxOutcome {
  if (receipt.status === 0) {
    return { kind: "reverted" };
  }

  const buybackIface = NaviBuyback__factory.createInterface();
  const normalizedBuyback = buybackAddress?.toLowerCase();

  for (const log of receipt.logs) {
    if (normalizedBuyback && log.address.toLowerCase() !== normalizedBuyback) {
      continue;
    }
    try {
      const parsed = buybackIface.parseLog(log);
      if (parsed.name === "BuybackExecuted") {
        return {
          kind: "executed",
          usdcIn: parsed.args.usdcIn,
          naviBurned: parsed.args.naviBurned,
        };
      }
      if (parsed.name === "BuybackSkipped") {
        const reasonCode = Number(parsed.args.reasonCode);
        return {
          kind: "skipped",
          reasonCode,
          reasonLabel: BUYBACK_SKIP_LABELS[reasonCode] ?? `UNKNOWN_${reasonCode}`,
        };
      }
    } catch {
      // not a buyback log
    }
  }

  return { kind: "unknown" };
}

export async function fetchBuybackOutcomeFromTx(
  provider: ethers.providers.Provider,
  txHash: string
): Promise<BuybackTxOutcome> {
  const receipt = await provider.getTransactionReceipt(txHash);
  if (!receipt) {
    return { kind: "unknown" };
  }
  return parseBuybackReceipt(receipt, requireBuybackAddress());
}

export async function executeBuyback(
  signer: Signer,
  wagmiParams?: WagmiParams
): Promise<{ txHash: string | null; outcome: BuybackTxOutcome }> {
  const buybackAddress = requireBuybackAddress();
  const txHash = await sendContractTx(
    signer,
    buybackAddress,
    NaviBuyback__factory.abi,
    "executeBuyback",
    [],
    wagmiParams
  );

  if (!txHash) {
    return { txHash: null, outcome: { kind: "unknown" } };
  }

  const provider = signer.provider;
  if (!provider) {
    return { txHash, outcome: { kind: "unknown" } };
  }

  const receipt = await provider.waitForTransaction(txHash);
  if (!receipt) {
    return { txHash, outcome: { kind: "unknown" } };
  }

  return {
    txHash,
    outcome: parseBuybackReceipt(receipt, buybackAddress),
  };
}
