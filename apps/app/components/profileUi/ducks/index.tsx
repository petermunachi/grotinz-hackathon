import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ProfileSubmission {
  id: string;
  ipfsHash: string;
  submittedAt: number;
  submittedAtBlock: number;
  status: string;
  user: string;
  reviewedAt?: number | null;
  reviewedBy?: string | null;
  rejectionReason?: string | null;
  submittedTransaction?: string | null;
  reviewedTransaction?: string | null;
}

export interface UserProfile {
  address: string;
  currentProfileHash: string | null;
  hasApprovedProfile: boolean;
  currentProfileApprovedAt: number | null;
  totalSubmissions: number;
  pendingSubmissions: number;
  approvedSubmissions: number;
  rejectedSubmissions: number;
  firstSubmissionAt: number | null;
  lastSubmissionAt: number | null;
  submissions: Array<{
    id: string;
    ipfsHash: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    submittedAt: number;
    reviewedAt: number | null;
    reviewedBy: string | null;
    rejectionReason: string | null;
    submittedTransaction?: string | null;
    reviewedTransaction?: string | null;
  }>;
}

export interface UserProfileIpfsData {
  username: string;
  userAddress: string;
  bio: string;
  userProfileImage: string;
  socialMedia: {
    x: { handle: string; url: string };
    instagram: { handle: string; url: string };
    linkedin: { handle: string; url: string };
    telegram: { handle: string; url: string };
    website: string;
  };
  createdAt: string;
  version: string;
}

export interface GlobalStats {
  totalUsers: number;
  totalSubmissions: number;
  totalPendingSubmissions: number;
  totalApprovedProfiles: number;
  totalRejectedSubmissions: number;
  totalReviewers: number;
  lastSubmissionAt: number | null;
  lastReviewAt: number | null;
  updatedAt: number;
  updatedAtBlock: number;
}

export interface UserEarningEvent {
  role: string;
  amount: string;
  timestamp: string;
  txHash: string;
  paymentToken: {
    symbol: string;
  };
  category: string;
  virtualMarket?: { intId: string | number } | null;
}

export interface UserProfitSnapshot {
  hostEarnings: string;
  totalBetsVolume: string;
  totalGrossEarnings: string;
  totalNetEarnings: string;
  paymentTokenSymbol: string;
  dayStart: string;
  updatedAt: string;
}

export interface PaymentTokenStats {
  paymentToken: {
    symbol: string;
  };
  netEarningsCumulative: string;
  totalBetsVolume: string;
  activeBetsVolume: string;
  biggestWin: string;
}

export interface UserEarningsData {
  address: string;
  totalMarketsCreated: string;
  totalOwnedVMVolume: string;
  netEarningsCumulative: string;
  totalBetsVolume: string;
  biggestWin: string;
  paymentTokenStats: PaymentTokenStats[];
  earningEvents: UserEarningEvent[];
  profitSnapshots: UserProfitSnapshot[];
}

export interface ProfileManagementState {
  pendingSubmissions: ProfileSubmission[];
  userProfiles: Record<string, UserProfile>;
  userProfileIpfsData: Record<string, UserProfileIpfsData>;
  userEarnings: Record<string, UserEarningsData>;
  globalStats: GlobalStats | null;
  recentlyApproved: ProfileSubmission[];
  recentlyRejected: ProfileSubmission[];
  loading: {
    pendingSubmissions: boolean;
    userProfiles: boolean;
    userProfileIpfsData: boolean;
    userEarnings: boolean;
    globalStats: boolean;
    recentlyApproved: boolean;
    recentlyRejected: boolean;
  };
  error: string | null;
}

const initialState: ProfileManagementState = {
  pendingSubmissions: [],
  userProfiles: {},
  userProfileIpfsData: {},
  userEarnings: {},
  globalStats: null,
  recentlyApproved: [],
  recentlyRejected: [],
  loading: {
    pendingSubmissions: false,
    userProfiles: false,
    userProfileIpfsData: false,
    userEarnings: false,
    globalStats: false,
    recentlyApproved: false,
    recentlyRejected: false,
  },
  error: null,
};

const profileManagementSlice = createSlice({
  name: 'profileManagement',
  initialState,
  reducers: {
    // Pending submissions
    fetchPendingSubmissionsStart: (state) => {
      state.loading.pendingSubmissions = true;
      state.error = null;
    },
    fetchPendingSubmissionsSuccess: (state, action: PayloadAction<ProfileSubmission[]>) => {
      state.loading.pendingSubmissions = false;
      state.pendingSubmissions = action.payload;
    },
    fetchPendingSubmissionsFailure: (state, action: PayloadAction<string>) => {
      state.loading.pendingSubmissions = false;
      state.error = action.payload;
    },

    // User profiles
    fetchUserProfileStart: (state) => {
      state.loading.userProfiles = true;
      state.error = null;
    },
    fetchUserProfileSuccess: (state, action: PayloadAction<{ address: string; profile: UserProfile }>) => {
      state.loading.userProfiles = false;
      state.userProfiles[action.payload.address] = action.payload.profile;
    },
    fetchUserProfileFailure: (state, action: PayloadAction<string>) => {
      state.loading.userProfiles = false;
      state.error = action.payload;
    },

    // Global statistics
    fetchGlobalStatsStart: (state) => {
      state.loading.globalStats = true;
      state.error = null;
    },
    fetchGlobalStatsSuccess: (state, action: PayloadAction<GlobalStats>) => {
      state.loading.globalStats = false;
      state.globalStats = action.payload;
    },
    fetchGlobalStatsFailure: (state, action: PayloadAction<string>) => {
      state.loading.globalStats = false;
      state.error = action.payload;
    },

    // Recently approved
    fetchRecentlyApprovedStart: (state) => {
      state.loading.recentlyApproved = true;
      state.error = null;
    },
    fetchRecentlyApprovedSuccess: (state, action: PayloadAction<ProfileSubmission[]>) => {
      state.loading.recentlyApproved = false;
      state.recentlyApproved = action.payload;
    },
    fetchRecentlyApprovedFailure: (state, action: PayloadAction<string>) => {
      state.loading.recentlyApproved = false;
      state.error = action.payload;
    },

    // Recently rejected
    fetchRecentlyRejectedStart: (state) => {
      state.loading.recentlyRejected = true;
      state.error = null;
    },
    fetchRecentlyRejectedSuccess: (state, action: PayloadAction<ProfileSubmission[]>) => {
      state.loading.recentlyRejected = false;
      state.recentlyRejected = action.payload;
    },
    fetchRecentlyRejectedFailure: (state, action: PayloadAction<string>) => {
      state.loading.recentlyRejected = false;
      state.error = action.payload;
    },

    // Clear error
    clearError: (state) => {
      state.error = null;
    },

    // Update submission status (when approved/rejected)
    updateSubmissionStatus: (
      state,
      action: PayloadAction<{
        id: string;
        status: 'APPROVED' | 'REJECTED';
        reviewedBy?: string | null;
        reviewedAt?: number | null;
        rejectionReason?: string | null;
        reviewedTransaction?: string | null;
      }>
    ) => {
      const submission = state.pendingSubmissions.find(sub => sub.id === action.payload.id);
      if (submission) {
        // Update submission fields
        submission.status = action.payload.status;
        submission.reviewedBy = action.payload.reviewedBy ?? submission.reviewedBy ?? null;
        submission.reviewedAt = action.payload.reviewedAt ?? submission.reviewedAt ?? null;
        if (action.payload.status === 'REJECTED' && action.payload.rejectionReason) {
          submission.rejectionReason = action.payload.rejectionReason;
        }
        submission.reviewedTransaction = action.payload.reviewedTransaction ?? submission.reviewedTransaction ?? null;

        // Remove from pending submissions
        state.pendingSubmissions = state.pendingSubmissions.filter(sub => sub.id !== action.payload.id);
        
        // Add to appropriate recent list
        if (action.payload.status === 'APPROVED') {
          state.recentlyApproved.unshift(submission);
        } else {
          state.recentlyRejected.unshift(submission);
        }
      }
    },

    // User profile IPFS data
    fetchUserProfileIpfsDataStart: (state) => {
      state.loading.userProfileIpfsData = true;
      state.error = null;
    },
    fetchUserProfileIpfsDataSuccess: (state, action: PayloadAction<{ address: string; ipfsData: UserProfileIpfsData }>) => {
      state.loading.userProfileIpfsData = false;
      state.userProfileIpfsData[action.payload.address] = action.payload.ipfsData;
    },
    fetchUserProfileIpfsDataFailure: (state, action: PayloadAction<string>) => {
      state.loading.userProfileIpfsData = false;
      state.error = action.payload;
    },

    // User earnings data
    fetchUserEarningsStart: (state) => {
      state.loading.userEarnings = true;
      state.error = null;
    },
    fetchUserEarningsSuccess: (state, action: PayloadAction<{ address: string; earnings: UserEarningsData }>) => {
      state.loading.userEarnings = false;
      state.userEarnings[action.payload.address] = action.payload.earnings;
    },
    fetchUserEarningsFailure: (state, action: PayloadAction<string>) => {
      state.loading.userEarnings = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchPendingSubmissionsStart,
  fetchPendingSubmissionsSuccess,
  fetchPendingSubmissionsFailure,
  fetchUserProfileStart,
  fetchUserProfileSuccess,
  fetchUserProfileFailure,
  fetchGlobalStatsStart,
  fetchGlobalStatsSuccess,
  fetchGlobalStatsFailure,
  fetchRecentlyApprovedStart,
  fetchRecentlyApprovedSuccess,
  fetchRecentlyApprovedFailure,
  fetchRecentlyRejectedStart,
  fetchRecentlyRejectedSuccess,
  fetchRecentlyRejectedFailure,
  fetchUserProfileIpfsDataStart,
  fetchUserProfileIpfsDataSuccess,
  fetchUserProfileIpfsDataFailure,
  fetchUserEarningsStart,
  fetchUserEarningsSuccess,
  fetchUserEarningsFailure,
  clearError,
  updateSubmissionStatus,
} = profileManagementSlice.actions;

export default profileManagementSlice.reducer;
