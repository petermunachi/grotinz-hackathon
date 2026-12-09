import React, { useEffect, useState } from "react";
// import networkConfig from "config/networkConfig";
import { toast } from "react-toastify";
import { Trans, useLingui } from "@lingui/react/macro";
import useBodyScrollDisable from "hooks/useBodyScrollLock";
// import useGetPage from "hooks/useGetPage";
import { useAppDispatch, useAppSelector } from "redux/store";
// import { DOGYDRONE } from "utils/chains";
import { isCorrectNetwork } from "utils/helpers";
import { useAccount } from "wagmi";

import { webAppReducerActions } from "components/ducks";
import WalletButton from "components/shared/ConnectWallet";

// import { IndexableI } from "components/shared/Types.type";
import LanguageSwitcher from "../../LanguageSwitcher";
import MenuDesktop from "../Desktop/MenuDesktop";
// import BetListCategoryLinks from "../BetListCategoryLinks";
import LogoLink from "../LogoLink";

// import Notifications from "./MobileNavbarFooter/NotificationsMobile";

export const WalletDivider = () => {
  return <hr className="relative h-[60%] overflow-hidden border-l-[1px] border-white" />;
};

interface MobileModalOpenI {
  wallet: boolean;
  notifications: boolean;
  menu: boolean;
}

const initialMobileNavModalOpen = {
  wallet: false,
  notifications: false,
  menu: false,
};

const MobileNavbarHeader = () => {
  const { address, isConnected, chainId } = useAccount();
  const {t} = useLingui();

  // Email submission state
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"success" | "error" | null>(null);

  // Helper function to format USDT balance
  // const formatUSDTBalance = () => {
  //   if (!USDTBalance.data) return "$0.00";

  //   return `$${parseFloat(USDTBalance.data.formatted).toLocaleString("en-US", {
  //     minimumFractionDigits: 2,
  //     maximumFractionDigits: 2,
  //   })}`;
  // };

  // const DOGYDRONEBalance = useBalance({
  //   address,
  //   token: DOGYDRONE.address as unknown as `0x${string}`,
  //   chainId: networkConfig.networkId,
  //   watch: true,
  //   formatUnits: 18,
  // });

  const isShowConnectWalletModal = useAppSelector((state) => state.webAppReducer.isShowConnectWalletModal);
  const [isMobileModalOpen, setIsMobileModalOpen] = useState<MobileModalOpenI>(initialMobileNavModalOpen);
  // const { isBetsPlaced, isBetList, isOwnedBets } = useGetPage();

  useBodyScrollDisable(isMobileModalOpen.menu, isMobileModalOpen.notifications, isMobileModalOpen.wallet);

  const dispatch = useAppDispatch();

  // const handleSetModalOpen = (section: keyof MobileModalOpenI) => {
  //   setIsMobileModalOpen((prevState) => ({
  //     ...initialMobileNavModalOpen,
  //     [section]: !(prevState as IndexableI)[section],
  //   }));
  // };

  const handleEmailSubmit = async (e: any) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      setSubmitStatus('error');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          phone: "+991092384756",
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSubmitStatus('success');
        setEmail('');
        return toast.success(t`Email submitted successfully!`);
      } else {
        setSubmitStatus('error');
        return toast.error(t`Failed to submit email. Please try again.`);
      }
    } catch (error) {
      setSubmitStatus('error');
      return toast.error(t`Failed to submit email. Please try again.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // const handleClickOnLink = () => {
  //   setIsMobileModalOpen(initialMobileNavModalOpen);
  //   if (isShowConnectWalletModal) dispatch(webAppReducerActions.setShowConnectWalletModal(false));
  // };

  useEffect(() => {
    if (isShowConnectWalletModal) setIsMobileModalOpen({ ...initialMobileNavModalOpen, wallet: true });
    else setIsMobileModalOpen((prevState) => ({ ...prevState, wallet: false }));
  }, [isShowConnectWalletModal]);

  useEffect(() => {
    if (isMobileModalOpen.notifications || isMobileModalOpen.menu)
      dispatch(webAppReducerActions.setShowConnectWalletModal(false));
  }, [isMobileModalOpen.menu, isMobileModalOpen.notifications]);

  return (
    <header
      className={`sticky left-0 top-0 z-949 w-full px-4 py-2 bg-bgGray
                  backdrop-blur-md backdrop-brightness-90 transition-all md:z-1000`}
    >
      <div className="relative mx-auto flex h-[5.5rem] w-full max-w-1440 items-center justify-between px-4 py-4">
        <nav>
          <ul className="flex items-center gap-1">
            <li>
              <LogoLink />
            </li>
          </ul>
        </nav>
        <div className="relative flex h-full items-center gap-5 py-2 mt-4">
          <MenuDesktop />
        </div>
      </div>

      <div
        className="flex flex-col w-fit items-center gap-4 px-4 py-2 mx-auto rounded-full border border-[#F4F4F4] bg-white"
      >
        <div className="flex flex-row gap-2">
        <LanguageSwitcher />
        {address && chainId && isConnected && isCorrectNetwork(chainId) && (
          <>
            {/* <Notifications
              isModalOpen={isMobileModalOpen.notifications}
              setIsModalOpen={() => handleSetModalOpen("notifications")}
              /> */}
            {/* <p className="rounded-full py-2 px-3 border border-[#F4F4F4] font-semibold">
                {Number(DOGYDRONEBalance.data?.formatted).toFixed(2) || "0.00"}
                </p> */}
          </>
        )}
        <WalletButton className="!h-full md:!text-xs" />
        </div>
        <div className="flex flex-row px-4 pb-3">
          <p className="font-bold text-sm text-center"><Trans>
              Stay Updated!
            </Trans></p>
          <form onSubmit={handleEmailSubmit} className="relative">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              className={`w-full p-3 pr-20 font-light text-sm border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none
                ${submitStatus === 'success' ? 'border-green-500 focus:ring-green-500' : 
                  submitStatus === 'error' ? 'border-red-500 focus:ring-red-500' : 
                  'border-[#D2D2D2] focus:ring-blue-500'}`}
              placeholder={submitStatus === 'success' ? t`Email submitted!` : t`Enter your email`}
              required
            />
            <button
              type="submit"
              disabled={isSubmitting || !email}
              className={`absolute right-2 top-1/2 rounded-full transform -translate-y-1/2 px-4 py-2 text-xs font-light transition-colors duration-200 focus:outline-none
                ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 
                  submitStatus === 'success' ? 'bg-green/90 hover:bg-green/100' :
                  submitStatus === 'error' ? 'bg-red/90 hover:bg-red/100' :
                  'bg-black hover:bg-coolBlue'} text-white`}
            >
              {isSubmitting ? t`Sending...` : 
               submitStatus === 'success' ? t`Sent!` :
               submitStatus === 'error' ? t`Try Again` : t`Submit`}
            </button>
          </form>
        </div>
      </div>
    </header>
  );
};

export default MobileNavbarHeader;
