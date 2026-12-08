import React, { useState } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import { FiEdit3 } from 'react-icons/fi';
import { HiMiniShare } from 'react-icons/hi2';
import { RiFlagFill } from 'react-icons/ri';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useAppSelector } from 'redux/store';
import { useAccount } from 'wagmi';

import ThreeDotsIcon from "components/icons/ThreeDots";
import DropdownBox from "components/shared/DropdownBox";
import GeneralModal from "components/shared/Modals/GeneralModal";
import type { VoidFunctionT } from "components/shared/Modals/PopperModal";

interface ProfileCardProps {
  address?: string;
  isMobile?: boolean;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ address, isMobile = false }) => {
  const router = useRouter();
  const { address: connectedAddress } = useAccount();
  const allUserProfiles = useAppSelector((state: any) => state.profileManagement.userProfiles);
  const allIpfsData = useAppSelector((state: any) => state.profileManagement.userProfileIpfsData);
  
  // Normalize address to lowercase for lookup, but also check original case for backward compatibility
  const normalizedAddress = address?.toLowerCase();
  const userProfile = address && normalizedAddress
    ? (allUserProfiles[normalizedAddress] || allUserProfiles[address])
    : null;
  const ipfsData = address && normalizedAddress
    ? (allIpfsData[normalizedAddress] || allIpfsData[address])
    : null;
  

  const isOwnProfile = connectedAddress && address && connectedAddress.toLowerCase() === address.toLowerCase();
  
  const hasApprovedProfile = userProfile?.hasApprovedProfile || false;

  const formatDate = (timestamp: number | null) => {
    if (!timestamp) return '';
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const getProfileImageUrl = () => {
    if (hasApprovedProfile && ipfsData?.userProfileImage) {
      if (ipfsData.userProfileImage.startsWith('ipfs://')) {
        return `https://ipfs.io/ipfs/${ipfsData.userProfileImage.slice(7)}`;
      }
      return ipfsData.userProfileImage;
    }
    return '/imgs/no-profile-image.png';
  };


  const getBio = () => {
    if (hasApprovedProfile && ipfsData?.bio) {
      return ipfsData.bio;
    }
    return null;
  };

  const getJoinedDate = () => {
    if (!hasApprovedProfile) {
      return null; // Don't show joined date if no approved profile
    }
    if (userProfile?.firstSubmissionAt) {
      return `Joined ${formatDate(userProfile.firstSubmissionAt)}`;
    }
    if (ipfsData?.createdAt) {
      return `Joined ${ipfsData.createdAt}`;
    }
    return 'Joined August 2023';
  };
  const DotsButton = ({ isShown }: { isShown?: boolean }) => (
    <button
      className={`text-stateSoft/70 h-10 w-10 rounded-full flex items-center justify-center transition-colors ${
        isShown ? "outline outline-[3px] outline-badgeBlue/40" : ""
      }`}
    >
      <ThreeDotsIcon />
    </button>
  );
  const [showShareModal, setShowShareModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportFormData, setReportFormData] = useState({ name: '', email: '', message: '' });
  const [imageError, setImageError] = useState(false);

  const profileUrl = typeof window !== 'undefined' ? `${window.location.origin}/profile/${address}` : '';

  const imageSize = isMobile ? 120 : 172;

  return (
    <div className="flex flex-col items-center">
      <div className="relative mb-6">
        {hasApprovedProfile && ipfsData?.userProfileImage && !imageError ? (
          <div className={`w-[${imageSize}px] h-[${imageSize}px] rounded-full overflow-hidden bg-gray-100 flex items-center justify-center relative`} style={{ width: `${imageSize}px`, height: `${imageSize}px` }}>
            <Image
              src={getProfileImageUrl()}
              alt="Profile Avatar"
              className="rounded-full object-cover"
              width={imageSize}
              height={imageSize}
              onError={() => {
                setImageError(true);
              }}
            />
          </div>
        ) : (
          <div className={`w-[${imageSize}px] h-[${imageSize}px] rounded-full flex items-center justify-center bg-gray-100`} style={{ width: `${imageSize}px`, height: `${imageSize}px` }}>
            <FaUserCircle size={imageSize} className="text-gray-400" />
          </div>
        )}
        {hasApprovedProfile && (
          <div className={`absolute ${isMobile ? 'bottom-1 right-1' : 'bottom-2 right-2'} flex ${isMobile ? 'h-7 w-7' : 'h-9 w-9'} items-center justify-center rounded-full bg-purple border-[3px] border-white`}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`${isMobile ? 'h-4 w-4' : 'h-6 w-6'} text-white`}
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.539 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.783.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.92 8.72c-.783-.57-.381-1.81.588-1.81h3.462a1 1 0 00.95-.69l1.07-3.292z" />
            </svg>
          </div>
        )}
      </div>

      <div className={`flex space-x-2 ${isMobile ? 'mb-4' : 'mb-6'}`}>
        {isOwnProfile ? (
          <button
            onClick={() => router.push('/edit-profile')}
            className={`flex items-center gap-2 bg-badgeBlueAccent text-white ${isMobile ? 'py-1.5 px-3 text-sm' : 'py-2 px-4'} rounded-full hover:bg-badgeBlueAccent/90 transition-colors`}
          >
            <FiEdit3 size={isMobile ? 14 : 16} />
            <span>Edit</span>
          </button>
        ) : (
          <DropdownBox
            buttonClassName="!p-0"
            buttonChildren={
              <DotsButton />
            }
            placement="bottom-start"
            wrapperClassName=""
            dropDownClassName="w-60 overflow-hidden !rounded-2xl !p-1 !drop-shadow-md !border-1 !border-stateSoft/10"
            hasCloseButton={false}
            isWhite
          >
            {(handleClose: VoidFunctionT) => (
              <div className="flex flex-col text-base">
                <button
                  type="button"
                  onClick={() => {
                    setShowShareModal(true);
                    handleClose();
                  }}
                  className="flex items-center gap-3 px-1 py-3 rounded-xl hover:bg-black/5 text-textDefault"
                >
                  <span className="grid h-7 w-7 place-items-center text-textSubtle"><HiMiniShare size={20} /></span>
                  <span>Share profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReportModal(true);
                    handleClose();
                  }}
                  className="flex items-center gap-3 px-1 py-3 rounded-xl hover:bg-black/5 text-[#E53935]"
                >
                  <span className="grid h-7 w-7 place-items-center"><RiFlagFill size={20} /></span>
                  <span>Report</span>
                </button>
              </div>
            )}
          </DropdownBox>
        )}
      </div>

      {getBio() && (
        <p className={`text-center text-textMuted ${isMobile ? 'text-sm' : 'text-base'} ${isMobile ? 'mb-2 px-4' : 'mb-2 px-8'} max-w-md`}>
          {getBio()}
        </p>
      )}
      {getJoinedDate() && (
        <p className={`text-center text-stateSoft/30 ${isMobile ? 'text-xs' : 'text-sm'} ${isMobile ? 'mb-6' : 'mb-8'}`}>
          {getJoinedDate()}
        </p>
      )}

      {/* <div className="flex items-center justify-center w-full max-w-sm space-x-4">
        <div className="flex flex-col items-center flex-1">
          <div className="rounded-full p-3 mb-2">
            <Image
              src="/imgs/trust-score.png"
              alt="Trust Score"
              className="rounded-full"
              width={40}
              height={40}
            />
          </div>
          <p className="text-2xl font-bold text-gray-800">92%</p>
          <div className="flex items-center text-gray-500 text-sm mt-2">
            <span>Trust score</span>
            <span
              className="ml-1 text-gray-400 cursor-help"
              title="Your trust score indicates reliability."
            >
              ?
            </span>
          </div>
        </div>

        <div className="w-px h-24 bg-gray-200"></div>

        <div className="flex flex-col items-center flex-1">
          <div className="rounded-full p-3 mb-2">
            <Image
              src="/imgs/ranking.png"
              alt="Trust Score"
              className="rounded-full"
              width={40}
              height={40}
            />
          </div>
          <p className="text-2xl font-bold text-gray-800">#1</p>
          <p className="text-gray-500 text-sm">Ranking</p>
        </div>
      </div> */}

      {/* Share Modal */}
      <GeneralModal
        isOpen={showShareModal}
        setIsOpen={setShowShareModal}
        header="Share Profile"
        className="max-w-md"
      >
        <ShareProfileModal url={profileUrl} />
      </GeneralModal>

      {/* Report Modal */}
      <GeneralModal
        isOpen={showReportModal}
        setIsOpen={setShowReportModal}
        header="Report Profile"
        className="max-w-md"
      >
        <ReportProfileModal 
          address={address}
          formData={reportFormData}
          setFormData={setReportFormData}
          onClose={() => setShowReportModal(false)}
        />
      </GeneralModal>
    </div>
  );
};

// Share Profile Modal Component
const ShareProfileModal: React.FC<{ url: string }> = ({ url }) => {
  const [ShareButtons, setShareButtons] = useState<any>(null);
  const [error, setError] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  React.useEffect(() => {
    // Dynamically import react-share to avoid SSR issues
    import('react-share')
      .then((module) => {
        setShareButtons({
          FacebookShareButton: module.FacebookShareButton,
          FacebookIcon: module.FacebookIcon,
          TwitterShareButton: module.TwitterShareButton,
          TwitterIcon: module.TwitterIcon,
          TelegramShareButton: module.TelegramShareButton,
          TelegramIcon: module.TelegramIcon,
        });
      })
      .catch(() => {
        setError(true);
      });
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      setTimeout(() => {
        setLinkCopied(false);
      }, 2000);
    } catch (err) {
      // Silently fail - user can try again
      setLinkCopied(false);
    }
  };

  if (error) {
    return (
      <div className="py-4">
        <p className="text-sm text-gray-600 mb-4">Share this profile:</p>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyLink}
            className={`px-4 py-2 rounded-md transition-colors text-sm ${
              linkCopied 
                ? 'bg-green/90 hover:bg-green/100 text-white' 
                : 'bg-badgeBlueAccent hover:bg-badgeBlueAccent/90 text-white'
            }`}
          >
            {linkCopied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
      </div>
    );
  }

  if (!ShareButtons) {
    return <div className="py-4 text-center">Loading share options...</div>;
  }

  const {
    FacebookShareButton,
    FacebookIcon,
    TwitterShareButton,
    TwitterIcon,
    TelegramShareButton,
    TelegramIcon,
  } = ShareButtons;

  return (
    <div className="py-4">
      <p className="text-sm text-gray-600 mb-4 text-center">Share this profile:</p>
      <div className="flex items-center justify-center gap-3">
        <FacebookShareButton url={url} resetButtonStyle={false}>
          <FacebookIcon className="rounded-full" size={40} />
        </FacebookShareButton>
        <TwitterShareButton url={url} resetButtonStyle={false}>
          <TwitterIcon className="rounded-full" size={40} />
        </TwitterShareButton>
        <TelegramShareButton url={url} resetButtonStyle={false}>
          <TelegramIcon className="rounded-full" size={40} />
        </TelegramShareButton>
        <button
          onClick={handleCopyLink}
          className={`px-4 py-2 rounded-full transition-colors text-sm ${
            linkCopied 
              ? 'bg-green/90 hover:bg-green/100 text-white' 
              :'bg-badgeBlueAccent hover:bg-badgeBlueAccent/90 text-white'
          }`}
        >
          {linkCopied ? 'Copied!' : 'Copy Link'}
        </button>
      </div>
    </div>
  );
};

// Report Profile Modal Component
const ReportProfileModal: React.FC<{
  address?: string;
  formData: { name: string; email: string; message: string };
  setFormData: React.Dispatch<React.SetStateAction<{ name: string; email: string; message: string }>>;
  onClose: () => void;
}> = ({ address, formData, setFormData, onClose }) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormData({ name: '', email: '', message: '' });
    setTimeout(() => {
      onClose();
    }, 100);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="py-4 space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
          Name:
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
          Email:
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
          Message:
        </label>
        <textarea
          id="message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-[#E53935] rounded-md hover:bg-[#C62828] transition-colors"
        >
          Send
        </button>
      </div>
    </form>
  );
};

export default ProfileCard;
