import { gql } from "@apollo/client";

// ToDo: Call this "VirtualMarketVitualFloorCommonFields"
const BET_LIST_COMMON_FIELDS = gql`
  fragment VitualFloorCommonFields on VirtualMarket {
    id
    intId
    subcategory {
      slug
      id
      category {
        id
      }
    }
    title
    paymentToken {
      symbol
      address
      name
      decimals
    }
    isTest
    tResultSetMin
    videoSrc
    state
    tOpen
    betaOpen
    tClose
    tResolve
    tResultSetMax
    tResultChallengeMax
    resultUpdateAction
    totalSupply
    resultUpdateAction
    outcomes {
      index
      totalSupply
      totalWeightedSupply
      title
    }
    opponents {
      id
      title
      image
    }
    owner {
      id
    }
    creator {
      id
    }
    bonusAmount
    creationTxTimestamp
    uniqueParticipants
  }
`;

export const ALL_PUBLIC_VIRTUAL_FLOORS = gql`
  ${BET_LIST_COMMON_FIELDS}
  query AllVirtualMarkets(
    $skip: Int!
    $first: Int!
    $orderBy: String!
    $orderDirection: String!
    $searchText: String!
    $categoryIds: [String!]!
    $includeTest: Boolean!
    $subcategoryIds: [String!]!
    $vfState: [String!]!
  ) {
    virtualMarkets(
      first: $first
      skip: $skip
      where: {
        allText_contains_nocase: $searchText
        isListed: true
        isTest_in: [false, $includeTest]
        state_in: $vfState
        subcategory_in: $subcategoryIds
        category_: { id_in: $categoryIds }
      }
      orderBy: $orderBy
      orderDirection: $orderDirection
    ) {
      ...VitualFloorCommonFields
    }
  }
`;

export const PLACED_BETS_QUERY = gql`
  ${BET_LIST_COMMON_FIELDS}
  query PlacedBets($userId: ID!, $skip: Int!, $first: Int!) {
    user(id: $userId) {
      userVirtualMarkets(first: $first, skip: $skip, where: { totalBalancePlusTotalClaimedBalance_gt: 0 }) {
        userOutcomes(where: { totalBalancePlusTotalClaimedBalance_gt: 0 }) {
          userOutcomeTimeslots(where: { balancePlusClaimedBalance_gt: 0 }) {
            balance
            claimedBalance
            balancePlusClaimedBalance
            commitmentTimestamp
            outcomeTimeslot {
              timeslot
              outcome {
                title
                index
                virtualMarket {
                  tOpen
                  ...VitualFloorCommonFields
                  winningOutcome {
                    index
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

export const USER_OWNED_VIRTUAL_FLOORS = gql`
  ${BET_LIST_COMMON_FIELDS}
  query OwnedVirtualMarkets(
    $skip: Int!
    $first: Int!
    $userId: ID!
    $orderBy: String!
    $orderDirection: String!
    $includeTest: Boolean!
    $subcategoryIds: [String!]!
    $vfState: [String!]!
  ) {
    user(id: $userId) {
      ownedVirtualMarkets(
        where: { subcategory_in: $subcategoryIds, isTest_in: [false, $includeTest], state_in: $vfState }
        first: $first
        skip: $skip
        orderBy: $orderBy
        orderDirection: $orderDirection
      ) {
        ...VitualFloorCommonFields
      }
    }
  }
`;

export const VIRTUAL_FLOOR_BETS = gql`
  query VirtualMarketBets($vfIntId: String!) {
    virtualMarkets(where: { intId: $vfIntId }) {
      paymentToken {
        symbol
        address
        name
      }
      intId
      tResultChallengeMax
      outcomes {
        id
        index
        title
        outcomeTimeslots {
          outcomeTimeslotTransfers(where: { from: "0x0000000000000000000000000000000000000000" }) {
            amount
            timestamp
            to {
              id
            }
            outcomeTimeslot {
              outcome {
                index
                title
              }
            }
          }
        }
      }
    }
  }
`;

export const VIRTUAL_FLOOR = gql`
  fragment CommonOutcomeFields on Outcome {
    index
    title
    totalSupply
    totalWeightedSupply
    userOutcomes(where: { user_not: "0x0000000000000000000000000000000000000000" }) {
      user {
        id
      }
      totalBalance
      totalWeightedBalance
      totalBalancePlusTotalClaimedBalance
      userOutcomeTimeslots {
        balance
        balancePlusClaimedBalance
        commitmentTimestamp
        outcomeTimeslot {
          beta
          timeslot
          tokenId
          totalSupply
          outcomeTimeslotTransfers(where: { from: "0x0000000000000000000000000000000000000000" }) {
            txHash
            txTimestamp
            to {
              id
            }
            amount
          }
        }
        user {
          id
        }
        userOutcome {
          outcome {
            id
            index
            title
            totalSupply
            totalWeightedSupply
          }
        }
      }
    }
    outcomeTimeslots {
      timeslot
      totalSupply
    }
    virtualMarket {
      id
      intId
      state
      tClose
      tResolve
      tResultSetMin
      tResultSetMax
      tResultChallengeMax
      tOpen
      betaOpen
      totalSupply
      bonusAmount
      videoSrc
      optionalMinCommitmentAmount
      optionalMaxCommitmentAmount
      paymentToken {
        symbol
        decimals
        address
      }
    }
  }

  query VirtualMarkets($vfIntId: String!) {
    # ToDo: Once Graph starts using intId as the id,
    # revert to virtualMarket(id: $vfIntId)
    virtualMarkets(where: { intId: $vfIntId }) {
      id
      intId
      subcategory {
        slug
        category {
          id
        }
      }
      title
      description
      isListed
      paymentToken {
        symbol
        decimals
        address
        name
      }
      creationFeeRate
      platformFeeRate
      tCreated
      tOpen
      tClose
      tResolve
      tResultSetMin
      resultUpdateAction
      tResultSetMax
      tResultChallengeMax
      state
      videoSrc
      discordChannelId
      bonusAmount
      optionalMinCommitmentAmount
      optionalMaxCommitmentAmount
      winnerProfits
      outcomes {
        ...CommonOutcomeFields
      }
      winningOutcome {
        ...CommonOutcomeFields
      }
      totalSupply
      betaOpen
      owner {
        id
      }
      creator {
        id
      }
      challengeEvidenceHash
      challengeVotes {
        id
        outcomeIndex
      }
      opponents {
        id
        title
        image
      }
      resultSources {
        id
        title
        url
      }
      resolutionOrCancellationTxHash
    }
  }
`;

export const USER_SPECIFIC_VIRTUAL_FLOOR = gql`
  # See https://www.apollographql.com/docs/react/data/fragments/
  fragment UserSpecificCommonOutcomeFields on Outcome {
    index
    title
    totalSupply
    totalWeightedSupply
    userOutcomes(where: { user: $userId, totalBalance_gt: 0 }) {
      totalBalance
      totalWeightedBalance
      userOutcomeTimeslots(where: { balance_gt: 0 }) {
        balance
        balancePlusClaimedBalance
        commitmentTimestamp
        outcomeTimeslot {
          beta
          timeslot
          tokenId
        }
      }
    }
  }

  query ($vfIntId: String!, $userId: ID!) {
    # ToDo: Once Graph starts using intId as the id,
    # revert to virtualMarket(id: $vfIntId)
    virtualMarkets(where: { intId: $vfIntId }) {
      intId
      state
      creator {
        id
      }
      outcomes {
        ...UserSpecificCommonOutcomeFields
      }
      winningOutcome {
        ...UserSpecificCommonOutcomeFields
      }
      winnerProfits
      bonusAmount
    }
    user(id: $userId) {
      roleUsers {
        role {
          id
        }
      }
    }
  }
`;

export const NAVI_CONSOLATION_VAULT_CONFIG = gql`
  query NaviConsolationVaultConfig {
    naviConsolationVault(id: "singleton") {
      claimsEnabled
      cliffDuration
      releaseDuration
      balance
    }
  }
`;

export const NAVI_CREATOR_LOCKS_BY_CREATOR = gql`
  query NaviCreatorLocksByCreator($creator: Bytes!) {
    naviCreatorLocks(
      where: { creator: $creator }
      orderBy: createdAt
      orderDirection: desc
      first: 50
    ) {
      vmId
      amount
      released
      marketsCreatedCount
      createdAt
      releasedAt
    }
  }
`;

export const NAVI_CREATOR_LOCK_BY_VM = gql`
  query NaviCreatorLockByVm($vmId: ID!) {
    naviCreatorLock(id: $vmId) {
      vmId
      creator
      amount
      released
      createdAt
      releasedAt
    }
  }
`;

export const NAVI_FEE_SETTLEMENTS_BY_VM = gql`
  query NaviFeeSettlementsByVm($vmId: BigInt!) {
    naviFeeSettlements(
      where: { vmId: $vmId }
      orderBy: timestamp
      orderDirection: desc
    ) {
      grossAmount
      referralAmount
      opsAmount
      buybackAmount
      paymentToken
      timestamp
    }
  }
`;

export const NAVI_CONSOLATION_GRANT = gql`
  query NaviConsolationGrant($id: ID!) {
    naviConsolationGrant(id: $id) {
      vmId
      tokenId
      holder
      total
      claimed
      start
      cliffEnd
      end
      claims {
        amount
        timestamp
      }
    }
  }
`;

export const NAVI_CONSOLATION_GRANTS_BY_IDS = gql`
  query NaviConsolationGrantsByIds($ids: [ID!]!) {
    naviConsolationGrants(where: { id_in: $ids }) {
      id
      vmId
      tokenId
      holder
      total
      claimed
      start
      cliffEnd
      end
      claims {
        amount
        timestamp
      }
    }
  }
`;

export const NAVI_MARKET_WEEK_ALLOCATION = gql`
  query NaviMarketWeekAllocation($week: BigInt!, $vmId: BigInt!) {
    naviMarketWeekAllocations(where: { week: $week, vmId: $vmId }) {
      usdcLost
      marketPool
    }
  }
`;

export const NAVI_MARKET_WEEK_ALLOCATIONS_BY_VM = gql`
  query NaviMarketWeekAllocationsByVm($vmId: BigInt!) {
    naviMarketWeekAllocations(
      where: { vmId: $vmId }
      orderBy: week
      orderDirection: desc
      first: 1
    ) {
      week
      usdcLost
      marketPool
    }
  }
`;

export const NAVI_EMISSION_WEEKS = gql`
  query NaviEmissionWeeks($first: Int = 20) {
    naviEmissionWeeks(first: $first, orderBy: week, orderDirection: desc) {
      week
      consolationAmount
      reserveAmount
      timestamp
    }
    naviEmissionWeekSettlements(first: $first, orderBy: week, orderDirection: desc) {
      week
      burnedAmount
      timestamp
    }
  }
`;

export const NAVI_BUYBACK_HISTORY = gql`
  query NaviBuybackHistory($first: Int = 20) {
    naviBuybackExecutions(first: $first, orderBy: timestamp, orderDirection: desc) {
      id
      usdcIn
      naviOut
      naviBurned
      timestamp
    }
    naviBuybackSkips(first: $first, orderBy: timestamp, orderDirection: desc) {
      id
      reasonCode
      timestamp
    }
  }
`;

export const PAYMENT_TOKEN = gql`
  query ($includeTest: Boolean = false) {
    paymentTokens(where: { isWhitelisted: true, isTest_in: [false, $includeTest] }) {
      id
      address
      name
      symbol
      decimals
    }
  }
`;

export const OLDEST_CLAIMABLE_VIRTUAL_FLOORS = gql`
  query ClaimableVfsCreatedAfter($createdAfterTimestamp: Int!, $maxCount: Int!, $isTest: Boolean!) {
    virtualMarkets(
      where: {
        state_in: [
          Claimable_Payouts
          Claimable_Refunds_Flagged
          Claimable_Refunds_ResolvableNever
          Claimable_Refunds_ResolvedNoWinners
        ]
        tCreated_gt: $createdAfterTimestamp
        discordChannelId_not: "none"
        isTest: $isTest
      }
      orderBy: tCreated
      orderDirection: asc
      first: $maxCount
    ) {
      id
      intId
      discordChannelId
      isTest
      title
      state
      videoSrc
      paymentToken {
        symbol
        address
        name
      }
      subcategory {
        id
      }
    }
  }
`;

export const ERC1155_TOKEN_METADATA_QUERY = gql`
  query ($erc1155TokenId: String!) {
    # ToDo: Once Graph starts using numeric tokenId as the OutcomeTimeslot id,
    # revert to outcomeTimeslot(id: $erc1155TokenId)
    outcomeTimeslots(where: { tokenId: $erc1155TokenId }) {
      id
      timeslot
      beta
      outcome {
        totalSupply
        totalWeightedSupply
        id
        index
        title
        outcomeTimeslots {
          id
          timeslot
        }
        virtualMarket {
          id
          intId
          description
          title
          totalSupply
          totalFeeRate
          bonusAmount
          tOpen
          tClose
          videoSrc
          tResolve
          state
          isTest
          paymentToken {
            decimals
            symbol
            name
          }
          opponents {
            id
            image
            title
          }
          category {
            id
          }
          subcategory {
            id
            subid
          }
          outcomes {
            totalSupply
            index
          }
          winningOutcome {
            index
            title
          }
          winnerProfits
        }
      }
    }
  }
`;

export const NEW_VIRTUAL_FLOORS = gql`
  query NewVirtualMarkets($includeTest: Boolean!) {
    virtualMarkets(
      orderBy: creationTxTimestamp
      orderDirection: desc
      first: 20
      where: { isTest_in: [false, $includeTest] }
    ) {
      totalSupply
      intId
      title
      description
      category {
        id
      }
      tClose
      betaOpen
      bonusAmount
      videoSrc
      creationTxTimestamp
      paymentToken {
        symbol
        address
        name
      }
    }
  }
`;

export const NOTIFICATION_VIRTUAL_FLOOR_INFO = gql`
  ${BET_LIST_COMMON_FIELDS}
  query OwnedVirtualMarkets($userId: ID!) {
    virtualMarkets(orderBy: tOpen, orderDirection: asc) {
      ...VitualFloorCommonFields
    }
    user(id: $userId) {
      ownedVirtualMarkets(orderBy: tOpen, orderDirection: asc) {
        ...VitualFloorCommonFields
      }
      userVirtualMarkets(skip: 0, where: { totalBalancePlusTotalClaimedBalance_gt: 0 }) {
        userOutcomes(where: { totalBalancePlusTotalClaimedBalance_gt: 0 }) {
          userOutcomeTimeslots(where: { balancePlusClaimedBalance_gt: 0 }) {
            balance
            claimedBalance
            balancePlusClaimedBalance
            commitmentTimestamp
            outcomeTimeslot {
              timeslot
              outcome {
                title
                index
                virtualMarket {
                  tOpen
                  ...VitualFloorCommonFields
                  winningOutcome {
                    index
                    title
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

// ===========================================
// PROFILE MANAGEMENT QUERIES
// ===========================================

export const PENDING_PROFILES_QUERY = gql`
  query PendingProfiles($first: Int = 20, $skip: Int = 0) {
    profileSubmissions(
      where: { status_contains: "PENDING" }
      orderBy: submittedAt
      orderDirection: asc
      first: $first
      skip: $skip
    ) {
      id
      ipfsHash
      submittedAt
      submittedAtBlock
      user
      submittedTransaction
    }
  }
`;

export const USER_PROFILE_QUERY = gql`
  query UserProfile($address: ID!) {
    user(id: $address) {
      address
      currentProfileHash
      hasApprovedProfile
      currentProfileApprovedAt
      totalSubmissions
      pendingSubmissions
      approvedSubmissions
      rejectedSubmissions
      firstSubmissionAt
      lastSubmissionAt
      
      submissions(orderBy: submittedAt, orderDirection: desc) {
        id
        ipfsHash
        status
        submittedAt
        reviewedAt
        reviewedBy
        rejectionReason
        submittedTransaction
        reviewedTransaction
      }
    }
  }
`;

export const USER_PROFILE_SUBMISSIONS_QUERY = gql`
  query UserProfileSubmissions($user: String!, $first: Int = 50) {
    profileSubmissions(
      where: { user: $user }
      orderBy: submittedAt
      orderDirection: desc
      first: $first
    ) {
      id
      ipfsHash
      status
      submittedAt
      reviewedAt
      rejectionReason
    }
  }
`;

export const USER_PROFILE_SIMPLE_QUERY = gql`
  query UserProfileSimple($address: ID!) {
    users(where: { address: $address }) {
      currentProfileHash
      address
      rejectedSubmissions
      approvedSubmissions
      hasApprovedProfile
      totalSubmissions
      firstSubmissionAt
    }
  }
`;

export const GLOBAL_STATISTICS_QUERY = gql`
  query GlobalStatistics {
    globalStats(id: "global") {
      totalUsers
      totalSubmissions
      totalPendingSubmissions
      totalApprovedProfiles
      totalRejectedSubmissions
      totalReviewers
      lastSubmissionAt
      lastReviewAt
      updatedAt
      updatedAtBlock
    }
  }
`;

export const RECENTLY_APPROVED_QUERY = gql`
  query RecentlyApproved($first: Int = 10) {
    profileSubmissions(
      where: { status_contains: "APPROVED" }
      orderBy: reviewedAt
      orderDirection: desc
      first: $first
    ) {
      id
      ipfsHash
      user
      submittedAt
      reviewedAt
      reviewedBy
      reviewedTransaction
    }
  }
`;

export const RECENTLY_REJECTED_QUERY = gql`
  query RecentlyRejected($first: Int = 10) {
    profileSubmissions(
      where: { status_contains: "REJECTED" }
      orderBy: reviewedAt
      orderDirection: desc
      first: $first
    ) {
      id
      ipfsHash
      user
      submittedAt
      reviewedAt
      reviewedBy
      rejectionReason
      reviewedTransaction
    }
  }
`;

// Simple test query to check subgraph connectivity
export const TEST_SUBGRAPH_QUERY = gql`
  query TestSubgraph {
    _meta {
      hasIndexingErrors
      block {
        number
        hash
      }
    }
  }
`;

// Alternative query without status filter to test basic connectivity
export const ALL_PROFILE_SUBMISSIONS_QUERY = gql`
  query AllProfileSubmissions($first: Int = 10) {
    profileSubmissions(first: $first) {
      id
      ipfsHash
      status
      submittedAt
    }
  }
`;

// User earnings query
export const USER_EARNINGS_QUERY = gql`
  query UserEarnings($address: ID!) {
    users(where: { id: $address }) {
      id
      totalMarketsCreated
      totalBetsCount
      totalOwnedVMVolume
      netEarningsCumulative
      paymentTokenStats {
        user {
          id
        }
        netEarningsCumulative
        paymentToken {
          symbol
        }
        totalBetsVolume
        activeBetsVolume
        biggestWin
      }
    }
    userEarningEvents(where: { user: $address }, orderBy: timestamp, orderDirection: desc) {
      role
      amount
      timestamp
      txHash
      paymentToken {
        symbol
      }
      category
      virtualMarket {
        id
        intId
      }
    }
    userProfitSnapshots(where: { user: $address }, orderBy: dayStart, orderDirection: asc) {
      hostEarnings
      totalBetsVolume
      totalGrossEarnings
      totalNetEarnings
      paymentTokenSymbol
      dayStart
      updatedAt
    }
  }
`;

// User referral data query
export const USER_REFERRAL_QUERY = gql`
  query UserReferrals($address: ID!) {
    users(where: { id: $address }) {
      id
      totalMarketCreatorReferrals
      totalBettorReferrals
      totalReferralEarnings
      claimableReferralEarnings
      referredBy {
        id
      }
      marketCreatorReferrals(where: {
        claimableReward_gt: 0
      }) {
        id
        timestamp
        txHash
        claimableReward
        hasClaimed
        referee {
          id
        }
        virtualMarket {
          intId
          referralRewardsExpiryTimestamp
        }
      }
      bettorReferrals(where: { 
        isClaimable: true
        potentialReward_gt: 0
      }) {
        id
        isClaimable
        hasClaimed
        potentialReward
        referee {
          id
        }
        txHash
        expiryStart
        virtualMarket {
          intId
          referralRewardsExpiryTimestamp
        }
      }
      referralRewards {
        id
        amount
        timestamp
        txHash
      }
    }
  }
`;

export const REFERRAL_PROGRAM_CONFIG_QUERY = gql`
  query ReferralProgramConfig {
    referralProgramConfigs {
      id
      referralExpiryWindow
    }
  }
`;

// Query for expired referral rewards that admin can sweep
export const EXPIRED_REFERRAL_REWARDS_QUERY = gql`
  query ExpiredReferralRewards($currentTimestamp: BigInt!) {
    virtualMarkets(
      where: {
        state: Claimable_Payouts
        referralRewardsExpiryTimestamp_lte: $currentTimestamp
        totalUnclaimedReferralRewards_gt: "0"
      }
      orderBy: referralRewardsExpiryTimestamp
      orderDirection: asc
    ) {
      intId
      title
      category {
        slug
      }
      referralRewardsExpiryTimestamp
      totalUnclaimedReferralRewards
      paymentToken {
        symbol
      }
    }
  }
`;

export const ELIGIBILITY_STATUS = gql`
  query EligibilityStatus($id: ID!) {
    eligibilityStatus(id: $id) {
      id
      revoked
      registeredAt
    }
  }
`;
