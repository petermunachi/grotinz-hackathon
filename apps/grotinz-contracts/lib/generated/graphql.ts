export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: string;
  String: string;
  Boolean: boolean;
  Int: number;
  Float: number;
  BigDecimal: string;
  BigInt: string;
  Bytes: string;
};

export type BettorReferral = {
  __typename?: 'BettorReferral';
  betAmount: Scalars['BigDecimal'];
  /** Timestamp when this referral became claimable. Null until `isClaimable` is true. */
  expiryStart?: Maybe<Scalars['BigInt']>;
  /** Whether the referrer has already claimed this bettor referral reward. */
  hasClaimed: Scalars['Boolean'];
  id: Scalars['ID'];
  /**
   * Whether this referral reward has been added to the referrer's claimableReferralEarnings.
   * Set to true when the VM resolves to Claimable_Payouts.
   */
  isClaimable: Scalars['Boolean'];
  /**
   * Potential reward calculated at bet time.
   * This reward is only actually claimable if the market resolves to Claimable_Payouts state.
   * Calculated as: (totalFeeRate * betAmount * protocolFeeRate) * bettorReferralFeePercent.
   */
  potentialReward: Scalars['BigDecimal'];
  referee: User;
  referrer: User;
  timestamp: Scalars['BigInt'];
  txHash: Scalars['Bytes'];
  virtualMarket: VirtualMarket;
};

export type Category = {
  __typename?: 'Category';
  id: Scalars['ID'];
  /** @deprecated Use `id` */
  slug: Scalars['String'];
  subcategories: Array<Subcategory>;
  virtualMarkets: Array<VirtualMarket>;
};

/**
 * One authorized-checker vote on a challenged result.
 * Id is `{txHash}-{logIndex}`. On-chain, each checker may vote once per VM.
 */
export type ChallengeVote = {
  __typename?: 'ChallengeVote';
  /** Checker account (lowercase hex address). */
  checker: Scalars['Bytes'];
  id: Scalars['ID'];
  outcomeIndex: Scalars['Int'];
  timestamp: Scalars['BigInt'];
  txHash: Scalars['Bytes'];
  vm: VirtualMarket;
};

/**
 * Wallet that completed one-time Concordium eligibility registration on-chain.
 * App reads this instead of eth_call / local pass cache for subsequent gated txs.
 */
export type EligibilityStatus = {
  __typename?: 'EligibilityStatus';
  /** Lowercase wallet address. */
  id: Scalars['ID'];
  policyId: Scalars['Bytes'];
  registeredAt: Scalars['BigInt'];
  registeredBlock: Scalars['BigInt'];
  registeredTx: Scalars['Bytes'];
  revoked: Scalars['Boolean'];
  revokedAt?: Maybe<Scalars['BigInt']>;
  revokedTx?: Maybe<Scalars['Bytes']>;
  wallet: Scalars['Bytes'];
};

export type MarketCreatorReferral = {
  __typename?: 'MarketCreatorReferral';
  /**
   * Reward that will be claimable when the market is resolved.
   * Calculated as: protocolFeeAmount * creatorReferralFeePercent.
   * This is an estimated value until the market is resolved.
   */
  claimableReward?: Maybe<Scalars['BigDecimal']>;
  /** Whether these creator referral rewards have already been claimed by the referrer. */
  hasClaimed: Scalars['Boolean'];
  id: Scalars['ID'];
  referee: User;
  referrer: User;
  timestamp: Scalars['BigInt'];
  txHash: Scalars['Bytes'];
  virtualMarket: VirtualMarket;
};

/** Successful NAVI buyback execution. */
export type NaviBuybackExecution = {
  __typename?: 'NaviBuybackExecution';
  /** `{txHash}-{logIndex}`. */
  id: Scalars['ID'];
  /** NAVI burned (18 decimals). */
  naviBurned: Scalars['BigDecimal'];
  /** NAVI received from swap (18 decimals). */
  naviOut: Scalars['BigDecimal'];
  timestamp: Scalars['BigInt'];
  /** USDC spent (6 decimals). */
  usdcIn: Scalars['BigDecimal'];
};

/** USDC deposited into NaviBuyback by FeeRouter. */
export type NaviBuybackFunding = {
  __typename?: 'NaviBuybackFunding';
  /** USDC amount deposited (6 decimals). */
  amount: Scalars['BigDecimal'];
  /** `{txHash}-{logIndex}`. */
  id: Scalars['ID'];
  timestamp: Scalars['BigInt'];
};

/** Buyback execution skipped (safety gate or below min clip). */
export type NaviBuybackSkip = {
  __typename?: 'NaviBuybackSkip';
  /** `{txHash}-{logIndex}`. */
  id: Scalars['ID'];
  /** See NaviBuyback SKIP_* constants. */
  reasonCode: Scalars['Int'];
  timestamp: Scalars['BigInt'];
};

/** Single vested NAVI withdrawal against a consolation grant. */
export type NaviConsolationClaim = {
  __typename?: 'NaviConsolationClaim';
  amount: Scalars['BigDecimal'];
  grant: NaviConsolationGrant;
  /** `{txHash}-{logIndex}`. */
  id: Scalars['ID'];
  timestamp: Scalars['BigInt'];
};

/** Opened consolation grant for a losing commitment receipt. */
export type NaviConsolationGrant = {
  __typename?: 'NaviConsolationGrant';
  claimed: Scalars['BigDecimal'];
  claims: Array<NaviConsolationClaim>;
  cliffEnd: Scalars['BigInt'];
  end: Scalars['BigInt'];
  /** `keccak256(abi.encode(vmId, tokenId))` — on-chain grant storage key. */
  grantKey: Scalars['Bytes'];
  holder: Scalars['Bytes'];
  /** `{vmId}-{tokenId}` (matches on-chain grant lookup pair). */
  id: Scalars['ID'];
  start: Scalars['BigInt'];
  tokenId: Scalars['BigInt'];
  total: Scalars['BigDecimal'];
  vmId: Scalars['BigInt'];
};

/** Singleton tracking the consolation vault NAVI balance and last withdrawal. */
export type NaviConsolationVault = {
  __typename?: 'NaviConsolationVault';
  balance: Scalars['BigDecimal'];
  /** Whether user-facing open/claim is enabled on the vault. */
  claimsEnabled: Scalars['Boolean'];
  /** Global vesting cliff duration in seconds. */
  cliffDuration: Scalars['BigInt'];
  /** Always `singleton`. */
  id: Scalars['ID'];
  /** Unix timestamp of the most recent `ClaimsEnabledUpdated`; unset until first update. */
  lastClaimsEnabledUpdate?: Maybe<Scalars['BigInt']>;
  /** Unix timestamp of the most recent `VestingConfigUpdated`; unset until first update. */
  lastVestingConfigUpdate?: Maybe<Scalars['BigInt']>;
  /** Unix timestamp of the most recent withdrawal; unset until first withdraw. */
  lastWithdraw?: Maybe<Scalars['BigInt']>;
  /** Global vesting release duration in seconds. */
  releaseDuration: Scalars['BigInt'];
};

/** Per-vm NAVI creator lock record (free or locked). */
export type NaviCreatorLock = {
  __typename?: 'NaviCreatorLock';
  /** Locked NAVI (18 decimals); 0 for free-market creates. */
  amount: Scalars['BigDecimal'];
  createdAt: Scalars['BigInt'];
  creator: Scalars['Bytes'];
  /** vmId as decimal string. */
  id: Scalars['ID'];
  marketsCreatedCount: Scalars['BigInt'];
  released: Scalars['Boolean'];
  releasedAt?: Maybe<Scalars['BigInt']>;
  vmId: Scalars['BigInt'];
};

/** One entity per advanced emission week. */
export type NaviEmissionWeek = {
  __typename?: 'NaviEmissionWeek';
  consolationAmount: Scalars['BigDecimal'];
  /** Week index (0-based). */
  id: Scalars['ID'];
  reserveAmount: Scalars['BigDecimal'];
  timestamp: Scalars['BigInt'];
  week: Scalars['BigInt'];
};

/** Week settlement after `onWeekClosed` (burn or market pool allocation). */
export type NaviEmissionWeekSettlement = {
  __typename?: 'NaviEmissionWeekSettlement';
  allocations: Array<NaviMarketWeekAllocation>;
  burnedAmount: Scalars['BigDecimal'];
  /** Week index (0-based). */
  id: Scalars['ID'];
  marketIds: Array<Scalars['BigInt']>;
  timestamp: Scalars['BigInt'];
  totalUsdcLost: Scalars['BigDecimal'];
  week: Scalars['BigInt'];
  weeklyPool: Scalars['BigDecimal'];
};

/** Per-market protocol fee settlement after resolve. */
export type NaviFeeSettlement = {
  __typename?: 'NaviFeeSettlement';
  blockNumber: Scalars['BigInt'];
  /** Buyback slice allocated before swap (payment token decimals). */
  buybackAmount: Scalars['BigDecimal'];
  /** Gross protocol fee (payment token decimals). */
  grossAmount: Scalars['BigDecimal'];
  /** `{txHash}-{logIndex}`. */
  id: Scalars['ID'];
  /** Ops slice deposited to ProtocolReserveVault (payment token decimals). */
  opsAmount: Scalars['BigDecimal'];
  /** VM payment token for this settlement. */
  paymentToken: Scalars['Bytes'];
  /** Referral slice transferred to referral module (payment token decimals). */
  referralAmount: Scalars['BigDecimal'];
  timestamp: Scalars['BigInt'];
  vmId: Scalars['BigInt'];
};

/** Per-market USDC loss and settled NAVI pool for an emission week. */
export type NaviMarketWeekAllocation = {
  __typename?: 'NaviMarketWeekAllocation';
  /** `{week}-{vmId}`. */
  id: Scalars['ID'];
  marketPool: Scalars['BigDecimal'];
  settlement: NaviEmissionWeekSettlement;
  usdcLost: Scalars['BigDecimal'];
  vmId: Scalars['BigInt'];
  week: Scalars['BigInt'];
};

/** Payment-token ops share deposited to ProtocolReserveVault. */
export type NaviPaymentTokenReserveFunding = {
  __typename?: 'NaviPaymentTokenReserveFunding';
  amount: Scalars['BigDecimal'];
  blockNumber: Scalars['BigInt'];
  /** `{txHash}-{logIndex}`. */
  id: Scalars['ID'];
  timestamp: Scalars['BigInt'];
  token: Scalars['Bytes'];
};

/** Payment-token withdrawal from ProtocolReserveVault. */
export type NaviPaymentTokenReserveSpending = {
  __typename?: 'NaviPaymentTokenReserveSpending';
  amount: Scalars['BigDecimal'];
  blockNumber: Scalars['BigInt'];
  /** `{txHash}-{logIndex}`. */
  id: Scalars['ID'];
  timestamp: Scalars['BigInt'];
  to: Scalars['Bytes'];
  token: Scalars['Bytes'];
};

/** Singleton tracking the protocol reserve vault NAVI balance and last spend. */
export type NaviReserveVault = {
  __typename?: 'NaviReserveVault';
  balance: Scalars['BigDecimal'];
  /** Always `singleton`. */
  id: Scalars['ID'];
  /** Unix timestamp of the most recent spend; unset until first spend. */
  lastSpend?: Maybe<Scalars['BigInt']>;
};

export type Opponent = {
  __typename?: 'Opponent';
  id: Scalars['ID'];
  image: Scalars['String'];
  title: Scalars['String'];
  virtualMarket: VirtualMarket;
};

export type Outcome = {
  __typename?: 'Outcome';
  id: Scalars['ID'];
  index: Scalars['Int'];
  outcomeTimeslots: Array<OutcomeTimeslot>;
  title: Scalars['String'];
  /** Total amount over all commitments to this VM outcome. */
  totalSupply: Scalars['BigDecimal'];
  /** Total amount×beta over all commitments to this VM outcome. */
  totalWeightedSupply: Scalars['BigDecimal'];
  userOutcomeTimeslots: Array<UserOutcomeTimeslot>;
  userOutcomes: Array<UserOutcome>;
  virtualMarket: VirtualMarket;
};

/**
 * Groups commitments to a specific VM outcome that were made at a specific timeslot.
 * Every OutcomeTimeslot has a unique ERC-1155 token-id on the contract.
 */
export type OutcomeTimeslot = {
  __typename?: 'OutcomeTimeslot';
  beta: Scalars['BigDecimal'];
  id: Scalars['ID'];
  outcome: Outcome;
  outcomeTimeslotTransfers: Array<OutcomeTimeslotTransfer>;
  timeslot: Scalars['BigInt'];
  tokenId: Scalars['BigInt'];
  totalSupply: Scalars['BigDecimal'];
  userOutcomeTimeslots: Array<UserOutcomeTimeslot>;
};

/**
 * Represents a specific ERC-1155 TransferSingle event, incluing mints and burns.
 * TransferBatch events are treated as a sequence of TransferSingle events.
 */
export type OutcomeTimeslotTransfer = {
  __typename?: 'OutcomeTimeslotTransfer';
  amount: Scalars['BigDecimal'];
  from: User;
  id: Scalars['ID'];
  outcomeTimeslot: OutcomeTimeslot;
  /** @deprecated Use `txTimestamp` */
  timestamp: Scalars['BigInt'];
  to: User;
  txHash: Scalars['Bytes'];
  txTimestamp: Scalars['BigInt'];
};

/**
 * VM payment asset.
 *
 * ERC-20 tokens load `name`, `symbol`, and `decimals` from the token contract.
 * The native sentinel `0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE` is not an ERC-20.
 * For that address the subgraph stores synthetic metadata: name `Native USDC`, symbol `USDC`, decimals `18`.
 */
export type PaymentToken = {
  __typename?: 'PaymentToken';
  address: Scalars['Bytes'];
  decimals: Scalars['Int'];
  id: Scalars['ID'];
  isTest: Scalars['Boolean'];
  isWhitelisted: Scalars['Boolean'];
  name: Scalars['String'];
  symbol: Scalars['String'];
};

export type ReferralProgramConfig = {
  __typename?: 'ReferralProgramConfig';
  bettorReferralFeePercent: Scalars['BigDecimal'];
  creatorReferralFeePercent: Scalars['BigDecimal'];
  id: Scalars['ID'];
  referralExpiryWindow: Scalars['BigInt'];
};

export type ReferralReward = {
  __typename?: 'ReferralReward';
  amount: Scalars['BigDecimal'];
  id: Scalars['ID'];
  referrer: User;
  timestamp: Scalars['BigInt'];
  txHash: Scalars['Bytes'];
  virtualMarket: VirtualMarket;
};

export type ResultSource = {
  __typename?: 'ResultSource';
  id: Scalars['ID'];
  title: Scalars['String'];
  url: Scalars['String'];
  virtualMarket: VirtualMarket;
};

export enum ResultUpdateAction {
  AdminFinalizedChallenge = 'AdminFinalizedChallenge',
  AdminFinalizedUnsetResult = 'AdminFinalizedUnsetResult',
  CheckerFinalizedChallenge = 'CheckerFinalizedChallenge',
  CreatorSetResult = 'CreatorSetResult',
  ResolverSetResult = 'ResolverSetResult',
  SomeoneChallengedSetResult = 'SomeoneChallengedSetResult',
  SomeoneConfirmedUnchallengedResult = 'SomeoneConfirmedUnchallengedResult'
}

export type Role = {
  __typename?: 'Role';
  id: Scalars['ID'];
  roleUsers: Array<RoleUser>;
};

export type RoleUser = {
  __typename?: 'RoleUser';
  id: Scalars['ID'];
  role: Role;
  user: User;
};

export type Subcategory = {
  __typename?: 'Subcategory';
  category: Category;
  /**
   * Unique across all categories.
   * Currently formed by combining `subcategory.category.id + '/' + subcategory.subid`,
   * but this could change, so frontend code should treat this as an opaque string.
   */
  id: Scalars['ID'];
  /** @deprecated Use `subid` */
  slug: Scalars['String'];
  /** Unique only within the parent category. */
  subid: Scalars['String'];
  virtualMarkets: Array<VirtualMarket>;
};

/**
 * Tracks unique bettor referrals per referrer.
 * Used to ensure totalBettorReferrals counts unique bettors, not total bets.
 */
export type UniqueBettorReferral = {
  __typename?: 'UniqueBettorReferral';
  /** ID format: referrer-referee */
  id: Scalars['ID'];
  referee: User;
  referrer: User;
};

/**
 * Tracks unique market creator referrals per referrer.
 * Used to ensure totalMarketCreatorReferrals counts unique creators.
 */
export type UniqueMarketCreatorReferral = {
  __typename?: 'UniqueMarketCreatorReferral';
  /** ID format: referrer-referee */
  id: Scalars['ID'];
  referee: User;
  referrer: User;
};

export type User = {
  __typename?: 'User';
  activeBetsVolume: Scalars['BigDecimal'];
  bettorReferrals: Array<BettorReferral>;
  biggestWin: Scalars['BigDecimal'];
  biggestWinVm?: Maybe<VirtualMarket>;
  challengedVirtualMarkets: Array<VirtualMarket>;
  claimableReferralEarnings: Scalars['BigDecimal'];
  concurrentVirtualMarkets: Scalars['BigInt'];
  createdVirtualMarkets: Array<VirtualMarket>;
  earningEvents: Array<UserEarningEvent>;
  id: Scalars['ID'];
  marketCreatorReferrals: Array<MarketCreatorReferral>;
  maxConcurrentVirtualMarkets: Scalars['BigInt'];
  netEarningsCumulative: Scalars['BigDecimal'];
  outcomeTimeslotTransfersFrom: Array<OutcomeTimeslotTransfer>;
  outcomeTimeslotTransfersTo: Array<OutcomeTimeslotTransfer>;
  /** @deprecated Use `createdVirtualMarkets` */
  ownedVirtualMarkets: Array<VirtualMarket>;
  paymentTokenStats: Array<UserPaymentTokenStats>;
  profitSnapshots: Array<UserProfitSnapshot>;
  referralRewards: Array<ReferralReward>;
  referredBy?: Maybe<User>;
  roleUsers: Array<RoleUser>;
  totalBetsCount: Scalars['BigInt'];
  totalBetsVolume: Scalars['BigDecimal'];
  totalBettorReferrals: Scalars['BigInt'];
  totalClaimedVolume: Scalars['BigDecimal'];
  totalGains: Scalars['BigDecimal'];
  totalLoss: Scalars['BigDecimal'];
  totalMarketCreatorReferrals: Scalars['BigInt'];
  totalMarketsCreated: Scalars['BigInt'];
  totalOwnedVMVolume: Scalars['BigDecimal'];
  totalReferralEarnings: Scalars['BigDecimal'];
  totalRefundedVolume: Scalars['BigDecimal'];
  totalUniqueParticipantsOwnedVM: Scalars['BigInt'];
  userOutcomeTimeslots: Array<UserOutcomeTimeslot>;
  userOutcomes: Array<UserOutcome>;
  userVirtualMarkets: Array<UserVirtualMarket>;
};

export enum UserEarningCategory {
  BetLost = 'BetLost',
  BetWon = 'BetWon',
  HostFee = 'HostFee'
}

export type UserEarningEvent = {
  __typename?: 'UserEarningEvent';
  amount: Scalars['BigDecimal'];
  category: UserEarningCategory;
  id: Scalars['ID'];
  netProfit?: Maybe<Scalars['BigDecimal']>;
  paymentToken: PaymentToken;
  role: UserEarningRole;
  timestamp: Scalars['BigInt'];
  txHash: Scalars['Bytes'];
  user: User;
  virtualMarket?: Maybe<VirtualMarket>;
};

export enum UserEarningRole {
  Bettor = 'Bettor',
  Host = 'Host'
}

export type UserOutcome = {
  __typename?: 'UserOutcome';
  id: Scalars['ID'];
  outcome: Outcome;
  /** Mirrors on-chain ERC-1155 balance of this `User` summed over all `OutcomeTimeslot`s under this `Outcome`. */
  totalBalance: Scalars['BigDecimal'];
  totalBalancePlusTotalClaimedBalance: Scalars['BigDecimal'];
  totalClaimedBalance: Scalars['BigDecimal'];
  totalWeightedBalance: Scalars['BigDecimal'];
  user: User;
  userOutcomeTimeslots: Array<UserOutcomeTimeslot>;
  userVirtualMarket: UserVirtualMarket;
};

/**
 * Groups commitments to a specific VM outcome that were made at a specific timeslot, for a specific user.
 * Synonymous to the specific user’s ERC-1155 balance on the parent `OutcomeTimeslot`.
 */
export type UserOutcomeTimeslot = {
  __typename?: 'UserOutcomeTimeslot';
  /** Mirrors on-chain ERC-1155 balance of this `User` on this `OutcomeTimeslot`. */
  balance: Scalars['BigDecimal'];
  /**
   * This will always be updated to be `= balance + claimedBalance`.
   * Since we cannot query Graph for entities that have balance_gt: 0 OR claimedBalance_gt: 0,
   * we work around it by quering for balancePlusClaimedBalance_gt: 0
   */
  balancePlusClaimedBalance: Scalars['BigDecimal'];
  claimedBalance: Scalars['BigDecimal'];
  /** This is the commitment time */
  commitmentTimestamp: Scalars['BigInt'];
  id: Scalars['ID'];
  outcome: Outcome;
  outcomeTimeslot: OutcomeTimeslot;
  user: User;
  userOutcome: UserOutcome;
};

export type UserPaymentTokenStats = {
  __typename?: 'UserPaymentTokenStats';
  activeBetsVolume: Scalars['BigDecimal'];
  biggestWin: Scalars['BigDecimal'];
  biggestWinVm?: Maybe<VirtualMarket>;
  id: Scalars['ID'];
  netEarningsCumulative: Scalars['BigDecimal'];
  paymentToken: PaymentToken;
  totalBetsCount: Scalars['BigInt'];
  totalBetsVolume: Scalars['BigDecimal'];
  totalClaimedVolume: Scalars['BigDecimal'];
  totalGains: Scalars['BigDecimal'];
  totalLoss: Scalars['BigDecimal'];
  totalRefundedVolume: Scalars['BigDecimal'];
  user: User;
};

export type UserProfitSnapshot = {
  __typename?: 'UserProfitSnapshot';
  bettorGains: Scalars['BigDecimal'];
  bettorLoss: Scalars['BigDecimal'];
  bettorNetProfit: Scalars['BigDecimal'];
  day: Scalars['Int'];
  dayStart: Scalars['BigInt'];
  hostEarnings: Scalars['BigDecimal'];
  id: Scalars['ID'];
  paymentTokenSymbol: Scalars['String'];
  totalBetsVolume: Scalars['BigDecimal'];
  totalGrossEarnings: Scalars['BigDecimal'];
  totalNetEarnings: Scalars['BigDecimal'];
  updatedAt: Scalars['BigInt'];
  user: User;
};

/**
 * The user’s holdings on the VM.
 * Once the user claims payouts or refunds, the corresponding balances still remain under the Vm
 * and other the VmOutcome, but are transferred to `0x0000000000000000000000000000000000000000`.
 */
export type UserVirtualMarket = {
  __typename?: 'UserVirtualMarket';
  id: Scalars['ID'];
  lossRealized: Scalars['BigDecimal'];
  /** Mirrors on-chain ERC-1155 balance of this `User` summed over all `OutcomeTimeslot`s under all `Outcome`s under this VM. */
  totalBalance: Scalars['BigDecimal'];
  totalBalancePlusTotalClaimedBalance: Scalars['BigDecimal'];
  totalClaimedBalance: Scalars['BigDecimal'];
  user: User;
  userOutcomes: Array<UserOutcome>;
  virtualMarket: VirtualMarket;
};

export type VirtualMarket = {
  __typename?: 'VirtualMarket';
  allText: Scalars['String'];
  betaOpen: Scalars['BigDecimal'];
  bettorReferrals: Array<BettorReferral>;
  bonusAmount: Scalars['BigDecimal'];
  category: Category;
  /**
   * Optional: keccak256 anchor of the challenger's off-chain evidence.
   * Set from `resolutions(vmId).challengeEvidenceHash` when the result is challenged.
   * Zero is stored when the challenger passed a zero hash.
   */
  challengeEvidenceHash?: Maybe<Scalars['Bytes']>;
  challengeVotes: Array<ChallengeVote>;
  /** Optional: Only set if the result set by the creator has been challenged */
  challenger?: Maybe<User>;
  /** @deprecated Use `totalFeeRate` */
  creationFeeRate: Scalars['BigDecimal'];
  creationTxHash: Scalars['Bytes'];
  creationTxTimestamp: Scalars['BigInt'];
  creator: User;
  creatorReferral?: Maybe<MarketCreatorReferral>;
  description: Scalars['String'];
  discordChannelId: Scalars['String'];
  /** Optional: Only set if VM is cancelled because it was flagged. */
  flaggingReason?: Maybe<Scalars['String']>;
  id: Scalars['ID'];
  intId: Scalars['BigInt'];
  isListed: Scalars['Boolean'];
  isTest: Scalars['Boolean'];
  /** @deprecated Not good for comparison to MaxUint256; use `optionalMaxCommitmentAmount` */
  maxCommitmentAmount: Scalars['BigDecimal'];
  /** @deprecated Use `optionalMinCommitmentAmount` */
  minCommitmentAmount: Scalars['BigDecimal'];
  opponents: Array<Opponent>;
  optionalMaxCommitmentAmount?: Maybe<Scalars['BigDecimal']>;
  optionalMinCommitmentAmount?: Maybe<Scalars['BigDecimal']>;
  /** Optional referrer address provided at market creation time. */
  optionalReferrerAtCreation?: Maybe<Scalars['String']>;
  outcomes: Array<Outcome>;
  /** @deprecated Use `creator` */
  owner: User;
  paymentToken: PaymentToken;
  /** @deprecated Use `protocolFeeRate` */
  platformFeeRate: Scalars['BigDecimal'];
  protocolFeeRate: Scalars['BigDecimal'];
  referralRewards: Array<ReferralReward>;
  /** Timestamp when referral rewards expire (tResolve + referralExpiryWindow). Only set for resolved VMs with winners. */
  referralRewardsExpiryTimestamp?: Maybe<Scalars['BigInt']>;
  /** Total amount of remaining protocol fee recovered for this VM (when referral fees < 100%). */
  remainingProtocolFeeRecovered: Scalars['BigDecimal'];
  /** Optional: Only set if VM has been resolved or cancelled. */
  resolutionOrCancellationTxHash?: Maybe<Scalars['Bytes']>;
  /** Optional: Only set if VM has been resolved or cancelled. */
  resolutionOrCancellationTxTimestamp?: Maybe<Scalars['BigInt']>;
  resultSources: Array<ResultSource>;
  /** Optional: Only set if VM result has been every set by anyone. */
  resultUpdateAction?: Maybe<ResultUpdateAction>;
  state: VirtualMarketStateEnum;
  subcategory: Subcategory;
  tClose: Scalars['BigInt'];
  /** @deprecated Use `creationTxTimestamp` */
  tCreated: Scalars['BigInt'];
  tOpen: Scalars['BigInt'];
  tResolve: Scalars['BigInt'];
  /** Optional: Only set once CHALLENGE_WINDOW starts ticking. */
  tResultChallengeMax?: Maybe<Scalars['BigInt']>;
  /** Optional: Only set once SET_WINDOW starts ticking. */
  tResultSetMax: Scalars['BigInt'];
  /**
   * In current MarketChallengerOracle resolution implementation, this may seem redundant as it is always equal to `tResolve`.
   * However this might not hold for alternative resolution implementations.
   * `tResolve` is a core property of the VM, whereas `tResultSetMin` is specific to `MarketChallengerOracle`.
   */
  tResultSetMin: Scalars['BigInt'];
  title: Scalars['String'];
  totalBettorReferralRewards: Scalars['BigDecimal'];
  totalCreatorReferralRewards: Scalars['BigDecimal'];
  totalFeeRate: Scalars['BigDecimal'];
  totalSupply: Scalars['BigDecimal'];
  /** Total amount of unclaimed referral rewards that can be swept after expiry (matches totalReferralRewards[vmId] from contract). */
  totalUnclaimedReferralRewards: Scalars['BigDecimal'];
  uniqueParticipants: Scalars['BigInt'];
  userVirtualMarkets: Array<UserVirtualMarket>;
  /** Optional: Only set if video was uploaded during VM creation. */
  videoSrc?: Maybe<Scalars['String']>;
  /**
   * Total commitments to all outcomes + bonus amount - fees.
   * Optional: Only set if VM is resolved.
   */
  winnerProfits?: Maybe<Scalars['BigDecimal']>;
  /** Optional: Only set if VM is resolved. */
  winningOutcome?: Maybe<Outcome>;
};

export enum VirtualMarketStateEnum {
  Active_ResultChallenged = 'Active_ResultChallenged',
  Active_ResultNone = 'Active_ResultNone',
  Active_ResultSet = 'Active_ResultSet',
  Claimable_Payouts = 'Claimable_Payouts',
  Claimable_Refunds_Flagged = 'Claimable_Refunds_Flagged',
  Claimable_Refunds_ResolvableNever = 'Claimable_Refunds_ResolvableNever',
  Claimable_Refunds_ResolvedNoWinners = 'Claimable_Refunds_ResolvedNoWinners'
}

/**
 * Holds totals in a singleton entity with special id 'singleton'.
 *
 * Like a database table with a single row.
 */
export type VirtualMarketsAggregate = {
  __typename?: 'VirtualMarketsAggregate';
  /** Should be always 'singleton' */
  id: Scalars['ID'];
  /** The total number of VMs ever created. */
  totalVirtualMarketsCreated: Scalars['Int'];
};
