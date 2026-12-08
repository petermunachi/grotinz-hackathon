import { useEffect } from "react";
import { FaUserCircle } from "react-icons/fa";
import {
  FiLayers,
  FiLogOut,
  FiPlusCircle,
} from "react-icons/fi";
import { IoMdSettings } from "react-icons/io";
import { IoTrophy } from "react-icons/io5";
import useConnectWallet from "hooks/useConnectWallet";
import Image from "next/image";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "redux/store";
import { useAccount } from "wagmi";

import { fetchUserProfileWithIpfs } from "components/profileUi/ducks/thunk";
import DropdownBox from "components/shared/DropdownBox";
import type { VoidFunctionT } from "components/shared/Modals/PopperModal";

const MenuDesktop = () => {
  const router = useRouter();
  const { address: connectedAddress, isConnected } = useAccount();
  const { disconnectWallet } = useConnectWallet();
  const dispatch = useAppDispatch();

  const allUserProfiles = useAppSelector((state: any) => state.profileManagement.userProfiles);
  const allIpfsData = useAppSelector((state: any) => state.profileManagement.userProfileIpfsData);

  useEffect(() => {
    if (isConnected && connectedAddress) {
      dispatch(fetchUserProfileWithIpfs(connectedAddress));
    }
  }, [isConnected, connectedAddress, dispatch]);
  
  useEffect(() => {
    if (isConnected && connectedAddress) {
      dispatch(fetchUserProfileWithIpfs(connectedAddress));
    }
  }, [isConnected, connectedAddress, dispatch]);
  
  if (!isConnected || !connectedAddress) {
    return null;
  }
  
  const normalizedAddress = connectedAddress?.toLowerCase();
  const userProfile = connectedAddress && normalizedAddress
    ? (allUserProfiles[normalizedAddress] || allUserProfiles[connectedAddress])
    : null;
  const ipfsData = connectedAddress && normalizedAddress
    ? (allIpfsData[normalizedAddress] || allIpfsData[connectedAddress])
    : null;
  
  const hasApprovedProfile = userProfile?.hasApprovedProfile || false;
  
  const getProfileImage = () => {
    if (hasApprovedProfile && ipfsData?.userProfileImage) {
      const imageUrl = ipfsData.userProfileImage.startsWith('ipfs://')
        ? `https://ipfs.io/ipfs/${ipfsData.userProfileImage.slice(7)}`
        : ipfsData.userProfileImage;
      return { type: 'image' as const, url: imageUrl };
    }
    return { type: 'icon' as const };
  };
  
  const getUsername = () => {
    if (hasApprovedProfile && ipfsData?.username) {
      return ipfsData.username;
    }
    if (connectedAddress) {
      return `${connectedAddress.slice(0, 6)}...${connectedAddress.slice(-4)}`;
    }
    return 'User';
  };
  
  const handleProfileClick = () => {
    if (connectedAddress) {
      router.push(`/profile/${connectedAddress}`);
    }
  };

  const MenuItem = ({ icon, label, onClick }: { icon: JSX.Element; label: string; onClick: () => void }) => (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left transition-colors hover:bg-black/5"
    >
      <span className="grid h-7 w-7 place-items-center text-iconMuted">{icon}</span>
      <span className="text-sm text-textDefault">{label}</span>
    </button>
  );

  return (
    <DropdownBox
      buttonClassName="flex h-full w-10 items-center justify-center !p-0 overflow-hidden"
      buttonChildren={
        <div className="relative h-10 w-10 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
          {getProfileImage().type === 'image' ? (
            <Image
              src={getProfileImage().url}
              alt="Profile"
              width={40}
              height={40}
              className="rounded-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <FaUserCircle size={40} className="text-gray-400" />
          )}
        </div>
      }
      placement="bottom-end"
      wrapperClassName="h-full"
      dropDownClassName="w-72 overflow-hidden !rounded-lg !bg-white !drop-shadow-md !border-1 !border-stateSoft/10"
      hasCloseButton={false}
      isWhite
    >
      {(handleClose: VoidFunctionT) => (
        <div className="flex flex-col text-sm">
          <button
            type="button"
            onClick={() => {
              handleProfileClick();
              handleClose();
            }}
            className="flex items-center gap-3 px-3 pb-2 hover:bg-none cursor-pointer rounded-lg transition-colors"
          >
            <div className="relative h-10 w-10 rounded-full overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center">
              {getProfileImage().type === 'image' ? (
                <>
                  <Image
                    src={getProfileImage().url}
                    alt="Profile"
                    width={40}
                    height={40}
                    className="rounded-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      const parent = (e.target as HTMLImageElement).parentElement;
                      const icon = parent?.querySelector('svg');
                      if (icon) {
                        (icon as unknown as HTMLElement).style.display = 'block';
                      }
                    }}
                  />
                  <FaUserCircle size={40} className="text-gray-400 absolute" style={{ display: 'none' }} />
                </>
              ) : (
                <FaUserCircle size={40} className="text-gray-400" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-left">{getUsername()}</p>
            </div>
          </button>
          <hr className="my-1 border-stateSoft/10" />

          <nav className="flex flex-col">
            <MenuItem 
              icon={<IoTrophy size={16} />} 
              label="My Bets Placed" 
              onClick={() => {
                if (connectedAddress) {
                  router.push(`/profile/${connectedAddress}?isCurrentUser=true&tab=betPlaced`);
                }
                handleClose();
              }} 
            />
            <MenuItem 
              icon={<FiLayers size={16} />} 
              label="My Markets" 
              onClick={() => {
                if (connectedAddress) {
                  router.push(`/profile/${connectedAddress}?isCurrentUser=true&tab=myMarkets`);
                }
                handleClose();
              }} 
            />
          </nav>

          <hr className="my-1 border-stateSoft/10" />

          <nav className="flex flex-col">
            <MenuItem 
              icon={<IoMdSettings size={16} />} 
              label="Settings" 
              onClick={() => {
                router.push('/edit-profile');
                handleClose();
              }} 
            />
          </nav>

          <div className="px-1 py-2">
            <button
              type="button"
              onClick={() => {
                router.push('/make-prediction');
                handleClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-badgeBlueAccent px-2 py-2 text-white transition-colors hover:brightness-95"
            >
              <FiPlusCircle size={18} />
              <span className="text-[1.02rem]">Create Market</span>
            </button>
          </div>

          <hr className="my-1 border-stateSoft/10" />

          <div className="px-1">
            <MenuItem 
              icon={<FiLogOut size={18} />} 
              label="Disconnect" 
              onClick={() => {
                disconnectWallet();
                handleClose();
              }} 
            />
          </div>
        </div>
      )}
    </DropdownBox>
  );
};

export default MenuDesktop;
