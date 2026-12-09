import React, { useState } from "react";
import { toast } from "react-toastify";
import { Trans, useLingui } from "@lingui/react/macro";
import Link from "next/link";
import { isCorrectNetwork } from "utils/helpers";
import { useAccount } from "wagmi";

import WalletButton from "components/shared/ConnectWallet";

import LanguageSwitcher from "../../LanguageSwitcher";
// import BetListCategoryLinks from "../BetListCategoryLinks";
import LogoLink from "../LogoLink";

import MenuDesktop from "./MenuDesktop";
// import NotificationsDesktop from "./NotificationsDesktop";

export const WalletDivider = () => {
  return <hr className="relative h-[60%] overflow-hidden border-l-[1px] border-white" />;
};

const DesktopNavbar = () => {
  const { address, isConnected, chainId } = useAccount();
  const {t} = useLingui();
  
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"success" | "error" | null>(null);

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

  return (
    <header
      className={`max-h-32 sticky left-0 top-0 z-1000 flex mx-4 my-5 rounded-full backdrop-blur-md backdrop-brightness-90 shadow-sm
                  flex-col items-center justify-center transition-all bg-white`}
    >
      <div className="relative mx-auto flex h-[5.5rem] w-full max-w-1440 items-center justify-between px-4 py-4 md:px-8">
        <nav>
          <ul className="flex items-center gap-1 lg:gap-8">
            <li>
              <LogoLink />
            </li>
            <li className="hidden md:block">
              <Link href="/" className="text-[15px] text-textMuted hover:text-textDefault">
                Markets
              </Link>
            </li>
            {/* <li className="hidden md:block">
              <Link href="#" className="text-[15px] text-textMuted hover:text-textDefault">
                Leaderboard
              </Link>
            </li> */}
            <li className="hidden md:block">
              <Link href="/make-prediction" className="text-[15px] text-textMuted hover:text-textDefault">
                Create Market
              </Link>
            </li>
            <li className="hidden md:block">
              <Link href="#" target="_blank" rel="noopener noreferrer" className="text-[15px] text-textMuted hover:text-textDefault">
                Help & Docs
              </Link>
            </li>
          </ul>
        </nav>
        <div className="relative flex h-full items-center gap-5 py-2">
          <LanguageSwitcher />
          <p className="font-bold text-base"><Trans>Stay Updated!</Trans></p>
          <div className="mb-0 h-full">
            <form onSubmit={handleEmailSubmit} className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                className={`w-full p-3 pr-16 font-light text-xs border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none
                  ${submitStatus === 'success' ? 'border-green-500 focus:ring-green-500' : 
                    submitStatus === 'error' ? 'border-red-500 focus:ring-red-500' : 
                    'border-[#D2D2D2] focus:ring-blue-500'}`}
                placeholder={submitStatus === 'success' ? t`Email submitted!` : t`Enter your email`}
                required
              />
              <button
                type="submit"
                disabled={isSubmitting || !email}
                className={`absolute right-2 top-1/2 rounded-full transform -translate-y-1/2 px-4 py-1.5 text-xs font-light transition-colors duration-200 focus:outline-none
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
          <div
            className="flex w-fit items-center gap-2 md:h-full"
            >
            {address && chainId && isConnected && isCorrectNetwork(chainId) && (
              <>
                {/* <NotificationsDesktop /> */}
                {/* <p className="rounded-full py-2 px-3 border border-[#F4F4F4] font-semibold">
                  {USDTBalance.isLoading ? (
                    <span className="animate-pulse">Loading...</span>
                  ) : USDTBalance.isError ? (
                    <span className="text-red-500">Error</span>
                  ) : (
                    formatUSDTBalance()
                  )}
                </p> */}
              </>
            )}
            <WalletButton className="!h-full md:!text-xs" />
          </div>
          <MenuDesktop />
        </div>
      </div>
    </header>
  );
};

export default DesktopNavbar;
