import { createAsyncThunk } from '@reduxjs/toolkit';
import mainClient from 'config/apolloConfig';
import client, { isProfileSubgraphConfigured } from 'config/apolloConfig-profile';
import { ipfsHttpUrl } from 'utils/helpers';
import {
  ALL_PROFILE_SUBMISSIONS_QUERY,
  GLOBAL_STATISTICS_QUERY,
  PENDING_PROFILES_QUERY,
  RECENTLY_APPROVED_QUERY,
  RECENTLY_REJECTED_QUERY,
  TEST_SUBGRAPH_QUERY,
  USER_EARNINGS_QUERY,
  USER_PROFILE_QUERY,
  USER_PROFILE_SIMPLE_QUERY,
} from 'graphql/queries';

import {
  fetchGlobalStatsFailure,
  fetchGlobalStatsStart,
  fetchGlobalStatsSuccess,
  fetchPendingSubmissionsFailure,
  fetchPendingSubmissionsStart,
  fetchPendingSubmissionsSuccess,
  fetchRecentlyApprovedFailure,
  fetchRecentlyApprovedStart,
  fetchRecentlyApprovedSuccess,
  fetchRecentlyRejectedFailure,
  fetchRecentlyRejectedStart,
  fetchRecentlyRejectedSuccess,
  fetchUserEarningsFailure,
  fetchUserEarningsStart,
  fetchUserEarningsSuccess,
  fetchUserProfileFailure,
  fetchUserProfileIpfsDataFailure,
  fetchUserProfileIpfsDataStart,
  fetchUserProfileIpfsDataSuccess,
  fetchUserProfileStart,
  fetchUserProfileSuccess,
  type UserEarningsData,
  type UserProfileIpfsData,
} from './index';

// Test subgraph connectivity
export const testSubgraphConnectivity = createAsyncThunk(
  'profileManagement/testSubgraphConnectivity',
  async () => {
    try {
      const { data } = await client.query({
        query: TEST_SUBGRAPH_QUERY,
        fetchPolicy: 'no-cache',
      });
      return data;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Subgraph connectivity test failed:', error);
      throw error;
    }
  }
);

// Fetch all profile submissions (without status filter)
export const fetchAllProfileSubmissions = createAsyncThunk(
  'profileManagement/fetchAllProfileSubmissions',
  async (params: { first?: number } = {}) => {
    try {
      const { data } = await client.query({
        query: ALL_PROFILE_SUBMISSIONS_QUERY,
        variables: {
          first: params.first || 10,
        },
        fetchPolicy: 'cache-first',
      });

      return data.profileSubmissions || [];
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to fetch all profile submissions:', error);
      throw error;
    }
  }
);

// Fetch pending profile submissions
export const fetchPendingSubmissions = createAsyncThunk(
  'profileManagement/fetchPendingSubmissions',
  async (params: { first?: number; skip?: number } = {}, { dispatch }) => {
    dispatch(fetchPendingSubmissionsStart());
    
    try {
      const { data } = await client.query({
        query: PENDING_PROFILES_QUERY,
        variables: {
          first: params.first || 20,
          skip: params.skip || 0,
        },
        fetchPolicy: 'cache-first',
      });

      const submissions = data.profileSubmissions || [];
      dispatch(fetchPendingSubmissionsSuccess(submissions));
      return submissions;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch pending submissions';
      dispatch(fetchPendingSubmissionsFailure(errorMessage));
      throw error;
    }
  }
);

// Fetch user profile
export const fetchUserProfile = createAsyncThunk(
  'profileManagement/fetchUserProfile',
  async (address: string, { dispatch }) => {
    dispatch(fetchUserProfileStart());
    
    try {
      const { data } = await client.query({
        query: USER_PROFILE_QUERY,
        variables: { address },
        fetchPolicy: 'cache-first',
      });

      const profile = data.user;
      if (profile) {
        dispatch(fetchUserProfileSuccess({ address, profile }));
        return { address, profile };
      } else {
        throw new Error('User profile not found');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch user profile';
      dispatch(fetchUserProfileFailure(errorMessage));
      throw error;
    }
  }
);

// Fetch global statistics
export const fetchGlobalStats = createAsyncThunk(
  'profileManagement/fetchGlobalStats',
  async (_, { dispatch }) => {
    dispatch(fetchGlobalStatsStart());
    
    try {
      const { data } = await client.query({
        query: GLOBAL_STATISTICS_QUERY,
        fetchPolicy: 'cache-first',
      });

      const stats = data.globalStats;
      dispatch(fetchGlobalStatsSuccess(stats));
      return stats;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch global statistics';
      dispatch(fetchGlobalStatsFailure(errorMessage));
      throw error;
    }
  }
);

// Fetch recently approved profiles
export const fetchRecentlyApproved = createAsyncThunk(
  'profileManagement/fetchRecentlyApproved',
  async (params: { first?: number } = {}, { dispatch }) => {
    dispatch(fetchRecentlyApprovedStart());
    
    try {
      const { data } = await client.query({
        query: RECENTLY_APPROVED_QUERY,
        variables: {
          first: params.first || 10,
        },
        fetchPolicy: 'cache-first',
      });

      const approved = data.profileSubmissions || [];
      dispatch(fetchRecentlyApprovedSuccess(approved));
      return approved;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch recently approved';
      dispatch(fetchRecentlyApprovedFailure(errorMessage));
      throw error;
    }
  }
);

// Fetch recently rejected profiles
export const fetchRecentlyRejected = createAsyncThunk(
  'profileManagement/fetchRecentlyRejected',
  async (params: { first?: number } = {}, { dispatch }) => {
    dispatch(fetchRecentlyRejectedStart());
    
    try {
      const { data } = await client.query({
        query: RECENTLY_REJECTED_QUERY,
        variables: {
          first: params.first || 10,
        },
        fetchPolicy: 'cache-first',
      });

      const rejected = data.profileSubmissions || [];
      dispatch(fetchRecentlyRejectedSuccess(rejected));
      return rejected;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch recently rejected';
      dispatch(fetchRecentlyRejectedFailure(errorMessage));
      throw error;
    }
  }
);

// Fetch all admin data
export const fetchAllAdminData = createAsyncThunk(
  'profileManagement/fetchAllAdminData',
  async (_, { dispatch }) => {
    try {
      await Promise.all([
        dispatch(fetchPendingSubmissions({ first: 50 })),
        dispatch(fetchGlobalStats()),
        dispatch(fetchRecentlyApproved({ first: 10 })),
        dispatch(fetchRecentlyRejected({ first: 10 })),
      ]);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to fetch admin data:', error);
      throw error;
    }
  }
);

// Fetch IPFS data from hash
const fetchIpfsData = async (ipfsHash: string): Promise<UserProfileIpfsData> => {
  const response = await fetch(ipfsHttpUrl(ipfsHash));
  if (!response.ok) {
    throw new Error(`Failed to fetch IPFS data: ${response.statusText}`);
  }

  const data: UserProfileIpfsData = await response.json();
  return data;
};

// Fetch user profile with IPFS data
export const fetchUserProfileWithIpfs = createAsyncThunk(
  'profileManagement/fetchUserProfileWithIpfs',
  async (address: string, { dispatch }) => {
    dispatch(fetchUserProfileStart());

    if (!isProfileSubgraphConfigured) {
      dispatch(fetchUserProfileFailure('Profile subgraph is not configured for this network'));
      return null;
    }
    
    try {
      // First, try the simple query that matches the user's structure
      let userData;
      try {
        const { data } = await client.query({
          query: USER_PROFILE_SIMPLE_QUERY,
          variables: { address: address.toLowerCase() },
          fetchPolicy: 'cache-first',
        });

        if (data.users && data.users.length > 0) {
          userData = data.users[0];
        }
      } catch (error) {
        // Fallback to the original query if simple query fails
        const { data } = await client.query({
          query: USER_PROFILE_QUERY,
          variables: { address: address.toLowerCase() },
          fetchPolicy: 'cache-first',
        });

        if (data.user) {
          userData = {
            address: data.user.address,
            currentProfileHash: data.user.currentProfileHash,
            rejectedSubmissions: data.user.rejectedSubmissions,
            approvedSubmissions: data.user.approvedSubmissions,
            hasApprovedProfile: data.user.hasApprovedProfile,
            totalSubmissions: data.user.totalSubmissions,
            firstSubmissionAt: data.user.firstSubmissionAt,
          };
        }
      }

      if (!userData) {
        throw new Error('User profile not found');
      }

      // Normalize address to lowercase for consistent storage
      const normalizedAddress = userData.address.toLowerCase();

      // Transform to UserProfile format
      const profile = {
        address: userData.address,
        currentProfileHash: userData.currentProfileHash || null,
        hasApprovedProfile: userData.hasApprovedProfile || false,
        currentProfileApprovedAt: null,
        totalSubmissions: userData.totalSubmissions || 0,
        pendingSubmissions: 0,
        approvedSubmissions: userData.approvedSubmissions || 0,
        rejectedSubmissions: userData.rejectedSubmissions || 0,
        firstSubmissionAt: userData.firstSubmissionAt || null,
        lastSubmissionAt: null,
        submissions: [],
      };

      dispatch(fetchUserProfileSuccess({ address: normalizedAddress, profile }));

      // If currentProfileHash exists, fetch IPFS data
      if (profile.currentProfileHash) {
        dispatch(fetchUserProfileIpfsDataStart());
        try {
          const ipfsData = await fetchIpfsData(profile.currentProfileHash);
          dispatch(fetchUserProfileIpfsDataSuccess({ address: normalizedAddress, ipfsData }));
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to fetch IPFS data';
          dispatch(fetchUserProfileIpfsDataFailure(errorMessage));
          // Don't throw - we still have the profile data
        }
      }

      return { address, profile };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch user profile';
      dispatch(fetchUserProfileFailure(errorMessage));
      throw error;
    }
  }
);

// Fetch user earnings data
export const fetchUserEarnings = createAsyncThunk(
  'profileManagement/fetchUserEarnings',
  async (address: string, { dispatch }) => {
    dispatch(fetchUserEarningsStart());
    
    try {
      const normalizedAddress = address.toLowerCase();
      const { data } = await mainClient.query({
        query: USER_EARNINGS_QUERY,
        variables: { address: normalizedAddress },
        fetchPolicy: 'cache-first',
      });

      if (!data.users || data.users.length === 0) {
        throw new Error('User earnings data not found');
      }

      const userData = data.users[0];
      
      // Filter for USDC only
      const usdcStats = userData.paymentTokenStats?.find(
        (stat: any) => stat.paymentToken.symbol === 'USDC'
      );

      // Filter earning events for USDC only
      const usdcEarningEvents = (data.userEarningEvents || []).filter(
        (event: any) => event.paymentToken.symbol === 'USDC'
      );

      // Filter profit snapshots for USDC only
      const profitSnapshots = (data.userProfitSnapshots || []).filter(
        (snapshot: any) => snapshot.paymentTokenSymbol === 'USDC'
      );

      const earnings: UserEarningsData = {
        address: normalizedAddress,
        totalMarketsCreated: userData.totalMarketsCreated || '0',
        totalOwnedVMVolume: userData.totalOwnedVMVolume || '0',
        netEarningsCumulative: usdcStats?.netEarningsCumulative || userData.netEarningsCumulative || '0',
        totalBetsVolume: usdcStats?.totalBetsVolume || '0',
        biggestWin: usdcStats?.biggestWin || '0',
        paymentTokenStats: usdcStats ? [usdcStats] : [],
        earningEvents: usdcEarningEvents,
        profitSnapshots,
      };

      dispatch(fetchUserEarningsSuccess({ address: normalizedAddress, earnings }));
      return { address: normalizedAddress, earnings };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch user earnings';
      dispatch(fetchUserEarningsFailure(errorMessage));
      throw error;
    }
  }
);
