import React from 'react';
import { BiLogoTelegram } from 'react-icons/bi';
import Image from 'next/image';
import { useAppSelector } from 'redux/store';

import VerifiedHostBadge from 'components/eligibility/VerifiedHostBadge';

interface ProfileHeaderProps {
  address?: string;
  isMobile?: boolean;
  isVerifiedHost?: boolean;
  showGetVerifiedCta?: boolean;
  onGetVerified?: () => void;
  getVerifiedBusy?: boolean;
}

const SocialIconButton = ({ children, href, isMobile }: { children: React.ReactNode; href?: string; isMobile?: boolean }) => {
  if (!href) return null;
  
  return (
    <a 
      href={href} 
      target="_blank" 
      rel="noopener noreferrer"
      className={`${isMobile ? 'p-1.5' : 'p-2'} hover:bg-gray-100 rounded-md transition-colors duration-200`}
    >
      {children}
    </a>
  );
};

const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  address,
  isMobile = false,
  isVerifiedHost,
  showGetVerifiedCta,
  onGetVerified,
  getVerifiedBusy,
}) => {
  const allUserProfiles = useAppSelector((state: any) => state.profileManagement.userProfiles);
  const allIpfsData = useAppSelector((state: any) => state.profileManagement.userProfileIpfsData);
  
  // Normalize address to lowercase for lookup
  const normalizedAddress = address?.toLowerCase();
  const userProfile = address && normalizedAddress
    ? (allUserProfiles[normalizedAddress] || allUserProfiles[address])
    : null;
  const ipfsData = address && normalizedAddress
    ? (allIpfsData[normalizedAddress] || allIpfsData[address])
    : null;
  
  // Check if user has approved profile
  const hasApprovedProfile = userProfile?.hasApprovedProfile || false;
  
  // Get social media links from approved profile
  const socialMedia = hasApprovedProfile && ipfsData?.socialMedia ? ipfsData.socialMedia : null;
  
  // Check if each social has a URL
  const hasLinkedIn = socialMedia?.linkedin?.url && socialMedia.linkedin.url.trim() !== '';
  const hasTwitter = socialMedia?.x?.url && socialMedia.x.url.trim() !== '';
  const hasWebsite = socialMedia?.website && socialMedia.website.trim() !== '';
  const hasInstagram = socialMedia?.instagram?.url && socialMedia.instagram.url.trim() !== '';
  const hasTelegram = socialMedia?.telegram?.url && socialMedia.telegram.url.trim() !== '';

  return (
    <div className={`flex ${isMobile ? 'flex-col' : 'items-center justify-between'} ${isMobile ? 'mb-6' : 'mb-8'}`}>
      <div className="flex flex-col w-full min-w-0">
        <h1 className={`${isMobile ? 'text-sm' : 'text-3xl'} font-medium text-textDefault leading-tight ${isMobile ? 'mb-3' : ''} break-all`}>{address}</h1>
        {(isVerifiedHost || showGetVerifiedCta) && (
          <div className={`${isMobile ? 'mt-2' : 'mt-3'} flex flex-wrap items-center gap-2`}>
            {isVerifiedHost ? <VerifiedHostBadge /> : null}
            {!isVerifiedHost && showGetVerifiedCta ? (
              <button
                type="button"
                onClick={onGetVerified}
                disabled={getVerifiedBusy}
                className="px-3 py-1.5 rounded-full border border-gray-300 bg-white text-sm font-medium text-gray-900 hover:bg-gray-50 disabled:opacity-50"
              >
                {getVerifiedBusy ? 'Verifying…' : 'Get verified'}
              </button>
            ) : null}
          </div>
        )}
      </div>
      {(hasLinkedIn || hasTwitter || hasWebsite || hasInstagram || hasTelegram) && (
        <div className={`flex ${isMobile ? 'flex-wrap gap-1' : 'space-x-2'} text-textSubtle`}>
          {hasLinkedIn && (
            <SocialIconButton href={socialMedia?.linkedin?.url} isMobile={isMobile}>
              <Image src="/imgs/linkedin-icon.png" alt="LinkedIn" width={isMobile ? 18 : 20} height={isMobile ? 18 : 20} />
            </SocialIconButton>
          )}
          {hasTwitter && (
            <SocialIconButton href={socialMedia?.x?.url} isMobile={isMobile}>
              <Image src="/imgs/twitter-icon.png" alt="Twitter" width={isMobile ? 18 : 20} height={isMobile ? 18 : 20} />
            </SocialIconButton>
          )}
          {hasWebsite && (
            <SocialIconButton href={socialMedia?.website} isMobile={isMobile}>
              <Image src="/imgs/web-icon.png" alt="Web" width={isMobile ? 18 : 20} height={isMobile ? 18 : 20} />
            </SocialIconButton>
          )}
          {hasInstagram && (
            <SocialIconButton href={socialMedia?.instagram?.url} isMobile={isMobile}>
              <Image src="/imgs/instagram-icon.png" alt="Instagram" width={isMobile ? 18 : 20} height={isMobile ? 18 : 20} />
            </SocialIconButton>
          )}
          {hasTelegram && (
            <SocialIconButton href={socialMedia?.telegram?.url} isMobile={isMobile}>
              <BiLogoTelegram size={isMobile ? 18 : 20} />
            </SocialIconButton>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfileHeader;


