import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import networkConfig from 'config/networkConfig';
import { useEthersSigner } from 'connectors/ethers';
import usePersistTxToast from 'hooks/usePersistTxToast';
import { useWagmiParams } from 'hooks/useWagmiParams';
import Image from 'next/image';
import { useAppDispatch, useAppSelector } from 'redux/store';
import { CHAINS } from 'utils/chains';
import { useAccount } from 'wagmi';
import { approveProfile, rejectProfile } from 'web3Api/profileContract';

import { updateSubmissionStatus } from '../ducks';
import { fetchAllAdminData, fetchAllProfileSubmissions, testSubgraphConnectivity } from '../ducks/thunk';

interface UserProfileData {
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

interface AdminActionsProps {
  className?: string;
}

const formatDate = (timestamp: number) => {
  return new Date(timestamp * 1000).toLocaleString(undefined, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short',
    hour12: false,
  });
};

interface PendingSubmissionsSectionProps {
  pendingSubmissions: any[];
  loadingPendingSubmissions: boolean;
  profileData: Record<string, UserProfileData>;
  loadingProfiles: Record<string, boolean>;
  processingSubmission: string | null;
  onApprove: (submissionId: string, userAddress: string, ipfsHash: string) => void;
  onReject: (submissionId: string, userAddress: string, ipfsHash: string) => void;
}

const PendingSubmissionsSection: React.FC<PendingSubmissionsSectionProps> = ({
  pendingSubmissions,
  loadingPendingSubmissions,
  profileData,
  loadingProfiles,
  processingSubmission,
  onApprove,
  onReject,
}) => {
  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">Pending Submissions</h2>
        <p className="text-gray-600">Review and approve or reject profile submissions</p>
      </div>

      {loadingPendingSubmissions ? (
        <div className="p-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
          <p className="mt-2 text-gray-600">Loading pending submissions...</p>
        </div>
      ) : pendingSubmissions.length === 0 ? (
        <div className="p-6 text-center text-gray-500">No pending submissions</div>
      ) : (
        <div className="divide-y divide-gray-200">
          {pendingSubmissions.map((submission: any) => {
            const profile = profileData[submission.id];
            const isLoading = loadingProfiles[submission.id];

            return (
              <div key={submission.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start space-x-4">
                      {/* Profile Image */}
                      <div className="flex-shrink-0">
                        {isLoading ? (
                          <div className="w-16 h-16 bg-gray-200 rounded-full animate-pulse" />
                        ) : profile?.userProfileImage ? (
                          <Image
                            src={
                              profile.userProfileImage.startsWith('ipfs://')
                                ? `https://ipfs.io/ipfs/${profile.userProfileImage.slice(7)}`
                                : profile.userProfileImage
                            }
                            alt="Profile"
                            width={64}
                            height={64}
                            className="w-16 h-16 rounded-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = '/default-avatar.png';
                            }}
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
                            <span className="text-gray-600 text-sm">No Image</span>
                          </div>
                        )}
                      </div>

                      {/* Profile Details */}
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="text-lg font-medium text-gray-900">
                            {isLoading ? 'Loading...' : profile?.username || submission.user || 'Unknown User'}
                          </h3>
                          <span className="text-sm text-gray-500">
                            ({profile?.userAddress || submission.user})
                          </span>
                        </div>

                        {isLoading ? (
                          <div className="space-y-2 mb-4">
                            <div className="h-4 bg-gray-200 rounded animate-pulse" />
                            <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4" />
                          </div>
                        ) : (
                          profile && (
                            <div className="space-y-2 mb-4">
                              <p className="text-sm text-gray-700">
                                <span className="font-medium">Bio:</span> {profile.bio}
                              </p>

                              {/* Social Media Links */}
                              <div className="flex flex-wrap gap-2">
                                {profile.socialMedia.x.handle && (
                                  <a
                                    href={`https://x.com/${profile.socialMedia.x.handle}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                                  >
                                    X: @{profile.socialMedia.x.handle}
                                  </a>
                                )}
                                {profile.socialMedia.instagram.handle && (
                                  <a
                                    href={`https://instagram.com/${profile.socialMedia.instagram.handle}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-pink-100 text-pink-800"
                                  >
                                    IG: @{profile.socialMedia.instagram.handle}
                                  </a>
                                )}
                                {profile.socialMedia.linkedin.handle && (
                                  <a
                                    href={`https://linkedin.com/in/${profile.socialMedia.linkedin.handle}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                                  >
                                    LinkedIn: @{profile.socialMedia.linkedin.handle}
                                  </a>
                                )}
                                {profile.socialMedia.telegram.handle && (
                                  <a
                                    href={`https://t.me/${profile.socialMedia.telegram.handle}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                                  >
                                    TG: @{profile.socialMedia.telegram.handle}
                                  </a>
                                )}
                                {profile.socialMedia.website && (
                                  <a
                                    href={
                                      profile.socialMedia.website.startsWith('http://') ||
                                      profile.socialMedia.website.startsWith('https://')
                                        ? profile.socialMedia.website
                                        : `https://${profile.socialMedia.website}`
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800"
                                  >
                                    Website: {profile.socialMedia.website}
                                  </a>
                                )}
                              </div>
                            </div>
                          )
                        )}

                        <div className="text-sm text-gray-600 space-y-1">
                          <p>Submitted: {formatDate(submission.submittedAt)}</p>
                          <p>
                            IPFS Hash:{' '}
                            {submission.ipfsHash ? (
                              <a
                                href={
                                  submission.ipfsHash.startsWith('ipfs://')
                                    ? `https://ipfs.io/ipfs/${submission.ipfsHash.slice(7)}`
                                    : `https://ipfs.io/ipfs/${submission.ipfsHash}`
                                }
                                target="_blank"
                                rel="noreferrer"
                                className="underline break-all"
                              >
                                {submission.ipfsHash}
                              </a>
                            ) : (
                              'Unknown'
                            )}
                          </p>
                          {profile && (
                            <>
                              <p>Created: {profile.createdAt}</p>
                              <p>User Address: {profile.userAddress || submission.user || 'Unknown'}</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-3 ml-4">
                    <button
                      onClick={() =>
                        onApprove(
                          submission.id,
                          profile?.userAddress || submission.user,
                          submission.ipfsHash
                        )
                      }
                      disabled={processingSubmission === submission.id}
                      className="px-4 py-2 bg-green text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {processingSubmission === submission.id ? 'Processing...' : 'Approve'}
                    </button>
                    <button
                      onClick={() =>
                        onReject(
                          submission.id,
                          profile?.userAddress || submission.user,
                          submission.ipfsHash
                        )
                      }
                      disabled={processingSubmission === submission.id}
                      className="px-4 py-2 bg-red text-white rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {processingSubmission === submission.id ? 'Processing...' : 'Reject'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface RecentActivitySectionProps {
  title: string;
  items: any[];
  badgeText: string;
  userLabel: string;
  badgeClassName: string;
}

const RecentActivitySection: React.FC<RecentActivitySectionProps> = ({
  title,
  items,
  badgeText,
  userLabel,
  badgeClassName,
}) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
      </div>
      <div className="divide-y divide-gray-200">
        {items.slice(0, 5).map((submission: any) => {
          const reviewedTimestamp = submission.reviewedAt ?? submission.submittedAt;
          const ipfsHash: string | undefined = submission.ipfsHash;
          const ipfsUrl = ipfsHash
            ? ipfsHash.startsWith('ipfs://')
              ? `https://ipfs.io/ipfs/${ipfsHash.slice(7)}`
              : `https://ipfs.io/ipfs/${ipfsHash}`
            : undefined;

          return (
            <div key={submission.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm text-gray-700">
                    <span className="font-medium">{userLabel}:</span>{' '}
                    {submission.user ? (
                      <a
                        href={`${CHAINS[networkConfig.networkId].blockExplorerUrls}/address/${submission.user}`}
                        target="_blank"
                        rel="noreferrer"
                        className="underline break-all"
                      >
                        {submission.user}
                      </a>
                    ) : (
                      'Unknown'
                    )}
                  </p>
                  <p className="text-sm text-gray-700">
                    <span className="font-medium">Reviewer:</span>{' '}
                    {submission.reviewedBy || 'Unknown'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {badgeText === 'Approved'
                      ? 'Approved at'
                      : badgeText === 'Rejected'
                      ? 'Rejected at'
                      : `${badgeText} at`}
                    :{' '}
                    {reviewedTimestamp ? formatDate(reviewedTimestamp) : 'Unknown'}
                  </p>
                  {badgeText === 'Approved' && submission.reviewedTransaction && (
                    <p className="text-sm text-gray-600">
                      Approval tx hash:{' '}
                      <a
                        href={`${CHAINS[networkConfig.networkId].blockExplorerUrls}/tx/${submission.reviewedTransaction}`}
                        target="_blank"
                        rel="noreferrer"
                        className="underline break-all"
                      >
                        {submission.reviewedTransaction}
                      </a>
                    </p>
                  )}
                  {badgeText === 'Rejected' && submission.reviewedTransaction && (
                    <p className="text-sm text-gray-600">
                      Rejection tx hash:{' '}
                      <a
                        href={`${CHAINS[networkConfig.networkId].blockExplorerUrls}/tx/${submission.reviewedTransaction}`}
                        target="_blank"
                        rel="noreferrer"
                        className="underline break-all"
                      >
                        {submission.reviewedTransaction}
                      </a>
                    </p>
                  )}
                  {badgeText === 'Rejected' && submission.rejectionReason && (
                    <p className="text-sm text-gray-600">
                      Rejection reason: {submission.rejectionReason}
                    </p>
                  )}
                </div>
                {ipfsUrl && (
                  <a
                    href={ipfsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`${badgeClassName} inline-flex items-center justify-center`}
                  >
                    Profile
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const DashboardHeader: React.FC = () => (
  <div className="bg-white p-6 rounded-lg shadow">
    <h1 className="text-2xl font-bold text-gray-900 mb-4">Profile Management Dashboard</h1>
  </div>
);

const AdminActionsProfile: React.FC<AdminActionsProps> = ({ className = '' }) => {
  const dispatch = useAppDispatch();
  const signer = useEthersSigner();
  const wagmiParams = useWagmiParams();
  const { address: reviewerAddress } = useAccount();
  const { persistTxToast } = usePersistTxToast();
  
  const {
    pendingSubmissions,
    recentlyApproved,
    recentlyRejected,
    loading,
    error,
  } = useAppSelector((state: any) => state.profileManagement);

  const [processingSubmission, setProcessingSubmission] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<Record<string, UserProfileData>>({});
  const [loadingProfiles, setLoadingProfiles] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // First test subgraph connectivity
    dispatch(testSubgraphConnectivity())
      .then(() => {
        // If connectivity test passes, try to fetch all submissions first
        return dispatch(fetchAllProfileSubmissions({ first: 10 }));
      })
      .then(() => {
        // If that works, fetch the full admin data
        return dispatch(fetchAllAdminData());
      })
      .catch((error) => {
        // eslint-disable-next-line no-console
        console.error('Failed to initialize admin data:', error);
      });
  }, [dispatch]);

  // Fetch profile data for each pending submission
  useEffect(() => {
    pendingSubmissions.forEach((submission: any) => {
      if (!profileData[submission.id] && !loadingProfiles[submission.id]) {
        fetchProfileData(submission.ipfsHash, submission.id);
      }
    });
  }, [pendingSubmissions, profileData, loadingProfiles]);

  const handleApprove = async (submissionId: string, userAddress: string, ipfsHash: string) => {
    if (!signer) {
      toast.error('Please connect your wallet to approve profiles');
      return;
    }

    setProcessingSubmission(submissionId);
    try {
      toast.info('Approving profile...');
      
      // Call contract to approve profile
      const txHash = await approveProfile(signer, userAddress, ipfsHash, wagmiParams);
      
      if (txHash) {
        persistTxToast("Profile approved successful!", txHash);
        dispatch(
          updateSubmissionStatus({
            id: submissionId,
            status: 'APPROVED',
            reviewedBy: reviewerAddress ?? null,
            reviewedAt: Math.floor(Date.now() / 1000),
            reviewedTransaction: txHash,
          })
        );
      } else {
        toast.error('Failed to approve profile');
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error approving profile:', error);
      toast.error('Failed to approve profile');
    } finally {
      setProcessingSubmission(null);
    }
  };

  const handleReject = async (submissionId: string, userAddress: string, ipfsHash: string) => {
    if (!signer) {
      toast.error('Please connect your wallet to reject profiles');
      return;
    }

    const reason = prompt('Please provide a reason for rejection:');
    if (!reason) return;

    setProcessingSubmission(submissionId);
    try {
      toast.info('Rejecting profile...');
      
      // Call contract to reject profile
      const txHash = await rejectProfile(signer, userAddress, ipfsHash, reason, wagmiParams);
      
      if (txHash) {
        toast.success(`Profile rejected! Transaction: ${txHash}`);
        dispatch(
          updateSubmissionStatus({
            id: submissionId,
            status: 'REJECTED',
            reviewedBy: reviewerAddress ?? null,
            reviewedAt: Math.floor(Date.now() / 1000),
            rejectionReason: reason,
            reviewedTransaction: txHash,
          })
        );
      } else {
        toast.error('Failed to reject profile');
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error rejecting profile:', error);
      toast.error('Failed to reject profile');
    } finally {
      setProcessingSubmission(null);
    }
  };

  const fetchProfileData = async (ipfsHash: string, submissionId: string) => {
    if (profileData[submissionId] || loadingProfiles[submissionId]) {
      return; // Already loaded or loading
    }

    setLoadingProfiles(prev => ({ ...prev, [submissionId]: true }));

    try {
      // Convert IPFS hash to URL
      const ipfsUrl = ipfsHash.startsWith('ipfs://') 
        ? `https://ipfs.io/ipfs/${ipfsHash.slice(7)}`
        : `https://ipfs.io/ipfs/${ipfsHash}`;

      const response = await fetch(ipfsUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch IPFS data: ${response.statusText}`);
      }

      const data: UserProfileData = await response.json();
      setProfileData(prev => ({ ...prev, [submissionId]: data }));
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(`Failed to fetch profile data for ${ipfsHash}:`, error);
      // Set a fallback data structure
      setProfileData(prev => ({
        ...prev,
        [submissionId]: {
          username: 'Unknown',
          userAddress: 'Unknown',
          bio: 'Failed to load profile data',
          userProfileImage: '',
          socialMedia: {
            x: { handle: '', url: '' },
            instagram: { handle: '', url: '' },
            linkedin: { handle: '', url: '' },
            telegram: { handle: '', url: '' },
            website: ''
          },
          createdAt: '',
          version: '1.0'
        }
      }));
    } finally {
      setLoadingProfiles(prev => ({ ...prev, [submissionId]: false }));
    }
  };

  if (error) {
    return (
      <div className={`p-6 bg-red-50 border border-red-200 rounded-lg ${className}`}>
        <h2 className="text-xl font-semibold text-red-800 mb-2">Error</h2>
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => dispatch(fetchAllAdminData())}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <DashboardHeader />

      {/* Pending Submissions */}
      <PendingSubmissionsSection
        pendingSubmissions={pendingSubmissions}
        loadingPendingSubmissions={loading.pendingSubmissions}
        profileData={profileData}
        loadingProfiles={loadingProfiles}
        processingSubmission={processingSubmission}
        onApprove={handleApprove}
        onReject={handleReject}
      />

      {/* Recently Approved */}
      <RecentActivitySection
        title="Recently Approved"
        items={recentlyApproved}
        badgeText="Approved"
        userLabel="Approved user"
        badgeClassName="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
      />

      {/* Recently Rejected */}
      <RecentActivitySection
        title="Recently Rejected"
        items={recentlyRejected}
        badgeText="Rejected"
        userLabel="Rejected user"
        badgeClassName="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full"
      />
    </div>
  );
};

export default AdminActionsProfile;
