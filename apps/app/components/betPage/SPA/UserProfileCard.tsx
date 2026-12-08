import React, { useEffect } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import { useHostEligibility } from 'hooks/useHostEligibility';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useAppDispatch, useAppSelector } from 'redux/store';

import VerifiedHostBadge from 'components/eligibility/VerifiedHostBadge';
import { fetchUserProfileWithIpfs } from 'components/profileUi/ducks/thunk';

interface UserProfileCardProps {
  address: string;
}

const UserProfileCard: React.FC<UserProfileCardProps> = ({ address: propAddress }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const address = propAddress;
  const { isVerifiedHost } = useHostEligibility(address);

  const allUserProfiles = useAppSelector((state: any) => state.profileManagement.userProfiles);
  const allIpfsData = useAppSelector((state: any) => state.profileManagement.userProfileIpfsData);

  useEffect(() => {
    if (address && router.isReady) {
      dispatch(fetchUserProfileWithIpfs(address));
    }
  }, [address, router.isReady, dispatch]);

  const normalizedAddress = address?.toLowerCase();
  const userProfile = address && normalizedAddress
    ? (allUserProfiles[normalizedAddress] || allUserProfiles[address])
    : null;
  const ipfsData = address && normalizedAddress
    ? (allIpfsData[normalizedAddress] || allIpfsData[address])
    : null;
  const hasApprovedProfile = userProfile?.hasApprovedProfile || false;

  if (!address) {
    return null;
  }

  const handleViewProfile = () => {
    router.push(`/profile/${address}?isMarket=true`);
  };

  // If creator has approved profile, use their username; otherwise use shortened address
  const displayName = (hasApprovedProfile && ipfsData?.username) 
    ? ipfsData.username 
    : `${address.slice(0, 6)}...${address.slice(-4)}`;

  // Get profile image URL - use approved profile image if available
  const getProfileImageUrl = () => {
    if (hasApprovedProfile && ipfsData?.userProfileImage) {
      // Handle IPFS URLs
      if (ipfsData.userProfileImage.startsWith('ipfs://')) {
        return `https://ipfs.io/ipfs/${ipfsData.userProfileImage.slice(7)}`;
      }
      return ipfsData.userProfileImage;
    }
    return null;
  };

  const profileImageUrl = getProfileImageUrl();

  return (
    <div className="shadow-sm mx-auto my-2">
      <div className="bg-white rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative flex-shrink-0">
          {profileImageUrl ? (
            <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center overflow-hidden">
              <Image
                src={profileImageUrl}
                alt="Profile Avatar"
                className="rounded-full object-cover"
                width={64}
                height={64}
              />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-full flex items-center justify-center bg-gray-100" style={{ width: '56px', height: '56px' }}>
              <FaUserCircle size={56} className="text-gray-400" />
            </div>
          )}
          {hasApprovedProfile && (
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-purple rounded-full flex items-center justify-center border-2 border-white">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3 w-3 text-white"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.539 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.783.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.92 8.72c-.783-.57-.381-1.81.588-1.81h3.462a1 1 0 00.95-.69l1.07-3.292z" />
              </svg>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-gray-900">{displayName}</h3>
            {isVerifiedHost ? <VerifiedHostBadge /> : null}
          </div>
        </div>

        <div className="w-full sm:w-auto sm:ml-auto">
          <button
            onClick={handleViewProfile}
            className="w-full sm:w-auto px-4 py-2 rounded-full border border-gray-300 bg-white text-gray-900 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            View creator profile
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserProfileCard;

