import type { FC } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { IoChevronDown } from 'react-icons/io5';
import client from 'config/apolloConfig-profile';
import { USER_PROFILE_SUBMISSIONS_QUERY } from 'graphql/queries';
import Image from 'next/image';
import { useAccount } from 'wagmi';

type ProfileSubmission = {
  id: string;
  ipfsHash?: string | null;
  status?: string | null;
  submittedAt?: string | number | null;
  reviewedAt?: string | number | null;
  rejectionReason?: string | null;
};

interface UserProfileSubmissionsAccordionProps {
  isMobile?: boolean;
}

type SocialLink = {
  handle: string;
  url: string;
};

type ProfileData = {
  username: string;
  userAddress: string;
  bio: string;
  userProfileImage?: string | null;
  socialMedia: {
    x: SocialLink;
    instagram: SocialLink;
    linkedin: SocialLink;
    telegram: SocialLink;
    website: string;
  };
  createdAt?: string;
  version?: string;
};

const statusStyles: Record<string, string> = {
  PENDING: 'bg-orangeAccent',
  APPROVED: 'bg-greenAccent',
  REJECTED: 'bg-stateRed',
};

const formatTimestamp = (value?: string | number | null) => {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  const numericValue = typeof value === 'string' ? Number(value) : value;
  if (!Number.isFinite(numericValue)) {
    return '—';
  }

  try {
    return new Date(numericValue * 1000).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
};

const formatStatus = (status?: string | null) => {
  if (!status) {
    return 'Unknown';
  }

  return status
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const UserProfileSubmissionsAccordion: FC<UserProfileSubmissionsAccordionProps> = ({ isMobile = false }) => {
  const { address } = useAccount();
  const [submissions, setSubmissions] = useState<ProfileSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [profileData, setProfileData] = useState<Record<string, ProfileData>>({});
  const [loadingProfileData, setLoadingProfileData] = useState<Record<string, boolean>>({});

  const fetchSubmissions = useCallback(async () => {
    if (!address) {
      setSubmissions([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data } = await client.query<{ profileSubmissions: ProfileSubmission[] }>({
        query: USER_PROFILE_SUBMISSIONS_QUERY,
        variables: { user: address.toLowerCase() },
        fetchPolicy: 'network-only',
      });

      setSubmissions(data.profileSubmissions ?? []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch submissions';
      setError(message);
      setSubmissions([]);
    } finally {
      setIsLoading(false);
    }
  }, [address]);

  const fetchIpfsData = useCallback(
    async (submissionId: string, ipfsHash?: string | null) => {
      if (!ipfsHash || profileData[submissionId] || loadingProfileData[submissionId]) {
        return;
      }

      setLoadingProfileData((prev) => ({ ...prev, [submissionId]: true }));

      try {
        const ipfsUrl = ipfsHash.startsWith('ipfs://') ? `https://ipfs.io/ipfs/${ipfsHash.slice(7)}` : `https://ipfs.io/ipfs/${ipfsHash}`;
        const response = await fetch(ipfsUrl);

        if (!response.ok) {
          throw new Error(`Failed to fetch IPFS data for submission ${submissionId}`);
        }

        const data = (await response.json()) as ProfileData;
        setProfileData((prev) => ({ ...prev, [submissionId]: data }));
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(err);
      } finally {
        setLoadingProfileData((prev) => ({ ...prev, [submissionId]: false }));
      }
    },
    [loadingProfileData, profileData]
  );

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const sortedSubmissions = useMemo(() => {
    return [...submissions].sort((a, b) => {
      const aTime = Number(a.submittedAt ?? 0);
      const bTime = Number(b.submittedAt ?? 0);
      return bTime - aTime;
    });
  }, [submissions]);

  const currentProfileId = useMemo(() => {
    const latestApproved = sortedSubmissions.find(
      (submission) => (submission.status ?? '').toUpperCase() === 'APPROVED'
    );
    return latestApproved?.id ?? null;
  }, [sortedSubmissions]);

  useEffect(() => {
    sortedSubmissions.forEach((submission) => {
      fetchIpfsData(submission.id, submission.ipfsHash);
    });
  }, [sortedSubmissions, fetchIpfsData]);

  const renderSocialTags = (profile?: ProfileData) => {
    if (!profile?.socialMedia) return null;

    const socials = [
      profile.socialMedia.x?.handle && {
        label: 'X',
        value: `@${profile.socialMedia.x.handle}`,
        url: `https://x.com/${profile.socialMedia.x.handle}`,
      },
      profile.socialMedia.instagram?.handle && {
        label: 'Instagram',
        value: `@${profile.socialMedia.instagram.handle}`,
        url: `https://instagram.com/${profile.socialMedia.instagram.handle}`,
      },
      profile.socialMedia.linkedin?.handle && {
        label: 'LinkedIn',
        value: `@${profile.socialMedia.linkedin.handle}`,
        url: `https://linkedin.com/in/${profile.socialMedia.linkedin.handle}`,
      },
      profile.socialMedia.telegram?.handle && {
        label: 'Telegram',
        value: `@${profile.socialMedia.telegram.handle}`,
        url: `https://t.me/${profile.socialMedia.telegram.handle}`,
      },
      profile.socialMedia.website && {
        label: 'Website',
        value: profile.socialMedia.website,
        url: profile.socialMedia.website.startsWith('http')
          ? profile.socialMedia.website
          : `https://${profile.socialMedia.website}`,
      },
    ].filter(Boolean) as { label: string; value: string; url: string }[];

    if (!socials.length) return null;

    return (
      <div className="flex flex-wrap gap-2">
        {socials.map((social) => (
          <a
            key={social.label}
            href={social.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700"
          >
            {social.label}: {social.value}
          </a>
        ))}
      </div>
    );
  };

  const content = () => {
    if (!address) {
      return <p className="text-sm text-gray-600">Connect your wallet to view submissions.</p>;
    }

    if (isLoading) {
      return (
        <div className="flex items-center gap-3 text-gray-600">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-transparent" />
          <span>Loading submissions...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="space-y-3">
          <p className="text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={fetchSubmissions}
            className="inline-flex items-center rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Retry
          </button>
        </div>
      );
    }

    if (sortedSubmissions.length === 0) {
      return <p className="text-sm text-gray-600">No submissions yet. Submit your profile to see updates here.</p>;
    }

    return (
      <div className="space-y-4">
        {sortedSubmissions.map((submission) => {
          const statusKey = (submission.status ?? '').toUpperCase();
          const badgeClass = statusStyles[statusKey] ?? 'bg-gray-300 text-gray-800';
          const profile = profileData[submission.id];
          const profileLoading = loadingProfileData[submission.id];
          const isCurrentProfile = statusKey === 'APPROVED' && currentProfileId === submission.id;

          return (
            <div key={submission.id} className="rounded-xl border border-gray-200 p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-medium text-white ${badgeClass}`}>
                  {formatStatus(submission.status)}
                </span>
                {isCurrentProfile && (
                  <span className="rounded-full bg-blueAccent px-3 py-1 text-xs font-semibold text-black">
                    Current profile
                  </span>
                )}
              </div>

              <div className="mt-4 flex flex-col gap-4 sm:flex-row">
                <div className="flex-shrink-0">
                  {profileLoading ? (
                    <div className="h-16 w-16 animate-pulse rounded-full bg-gray-200" />
                  ) : profile?.userProfileImage ? (
                    <Image
                      src={
                        profile.userProfileImage.startsWith('ipfs://')
                          ? `https://ipfs.io/ipfs/${profile.userProfileImage.slice(7)}`
                          : profile.userProfileImage
                      }
                      alt="Profile avatar"
                      width={64}
                      height={64}
                      className="h-16 w-16 rounded-full object-cover"
                      onError={(event) => {
                        event.currentTarget.src = '/default-avatar.png';
                      }}
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-500">
                      No image
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-3">
                  <div>
                    <p className="text-base font-semibold text-gray-900">
                      {profileLoading ? 'Loading profile...' : profile?.username || 'Unknown user'}
                    </p>
                  </div>

                  {profile?.bio && <p className="text-sm text-gray-700">{profile.bio}</p>}

                  {renderSocialTags(profile)}
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500">Submitted</p>
                  <p className="text-sm text-gray-900">{formatTimestamp(submission.submittedAt)}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500">Reviewed</p>
                  <p className="text-sm text-gray-900">{formatTimestamp(submission.reviewedAt)}</p>
                </div>
              </div>

              {submission.rejectionReason && statusKey === 'REJECTED' && (
                <div className="mt-4 rounded-lg bg-red-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-red-700">Rejection reason</p>
                  <p className="text-sm text-red-800">{submission.rejectionReason}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className={`max-w-2xl mx-auto w-full ${isMobile ? 'p-4 pt-0' : 'px-8 pt-0'} pb-10`}>
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex w-full items-center justify-between px-6 py-4 text-left"
        >
          <div>
            <p className="text-base font-semibold text-gray-900">Your profile submissions</p>
            <p className="text-sm text-gray-500">
              {address ? `${submissions.length} submission${submissions.length === 1 ? '' : 's'}` : 'Connect wallet to view history'}
            </p>
          </div>
          <IoChevronDown
            size={24}
            className={`text-gray-500 transition-transform ${isOpen ? 'rotate-180' : 'rotate-0'}`}
          />
        </button>

        {isOpen && <div className="border-t border-gray-100 px-6 py-6">{content()}</div>}
      </div>
    </div>
  );
};

export default UserProfileSubmissionsAccordion;

