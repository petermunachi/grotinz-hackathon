import React, { useEffect } from "react";
import { ToastContainer } from "react-toastify";
import { sdk } from '@farcaster/miniapp-sdk';
import { Trans } from "@lingui/react/macro";
// import MobileNavbarFooter from "./Navbar/Mobile/MobileNavbarFooter";
// import HelpLinkBox from "./HelpLinkBox";
// import WalletSanctionedModal from "./WalletSanctionedModal";
import { ethers } from "ethers";
import useAppNetwork from "hooks/useAppNetwork";
import usePopStateListener from "hooks/usePopStateListener";
import useResponsive from "hooks/useResponsive";
import { useRouter } from "next/router";
import { useAppDispatch } from "redux/store";
import { isCountryBlocked } from "utils/helpers";
// import { isProduction } from "utils/helpers";
import { RoutesURLsEnum } from "utils/routes.type";

import MarketCreationHeader from "components/createBetPage/Main/make-prediction/Layout/MarketCreationHeader";
import { webAppReducerActions } from "components/ducks";
import ConnectWalletModal from "components/shared/ConnectWallet/ConnectWalletModal";
// import PWA from "components/shared/PWA";
import RestrictCountries from "components/shared/RestrictCountries";

import DesktopNavbar from "./Navbar/Desktop";
import MobileNavbarHeader from "./Navbar/Mobile/MobileNavbarHeader";
import PageTransitionLoader from "./PageTransitionLoader";

interface AuxPropsI {
  children: React.ReactNode;
}

const GlobalLayout = ({ children }: AuxPropsI) => {
  useAppNetwork();
  usePopStateListener();

  const dispatch = useAppDispatch();
  const { isMobile } = useResponsive();
  const router = useRouter();
  const { isReady, query } = router;
  const { asPath } = router;

  const handleExternalRedirection = async (url: string) => {
    try {
      const isInMiniApp = await sdk.isInMiniApp();

      if (isInMiniApp) {
        await sdk.actions.openUrl({ url });
      } else {
        window.open(url, "_blank");
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error handling external link:", error);
      window.open(url, "_blank");
    }
  };

  const whiteBgRoutes = ["/make-prediction"];
  const currentRoute = `/${asPath.split("/")[1]}`;
  const isWhiteBg = whiteBgRoutes.includes(currentRoute);

  useEffect(() => {
    const body = document.body;
    if (isWhiteBg) {
      body.classList.remove("bg-bgGray");
      body.classList.add("bg-[#FAFAFA]");
    } else {
      body.classList.remove("bg-[#FAFAFA]");
      body.classList.add("bg-bgGray");
    }
  }, [isWhiteBg]);

  useEffect(() => {
    const checkBlockedCountry = async () => {
      const isBlocked = await isCountryBlocked();
      if (isBlocked) {
        dispatch(webAppReducerActions.setIsCountryBlocked(true));
      } else {
        dispatch(webAppReducerActions.setIsCountryBlocked(false));
      }
    };
    checkBlockedCountry();
  }, []);


  useEffect(() => {
    const handleAppHeight = () => {
      document.documentElement.style.setProperty("--app-height", `${ window.innerHeight }px`);
    };
    window.addEventListener("resize", handleAppHeight);
    handleAppHeight();
  }, []);

  // Handle referrer address from URL query param
  useEffect(() => {
    if (isReady && query.refer) {
      const referrerAddress = query.refer as string;

      // Validate that refer is a valid Ethereum address
      if (referrerAddress && ethers.utils.isAddress(referrerAddress)) {
        try {
          localStorage.setItem('referrer_address', referrerAddress);
          // Remove the refer query parameter from URL
          const newQuery = { ...query };
          delete newQuery.refer;
          router.replace(
            {
              pathname: router.pathname,
              query: newQuery,
            },
            undefined,
            { shallow: true }
          );
        } catch (error) {
          // eslint-disable-next-line no-console
          console.error('Failed to store referrer address:', error);
        }
      } else {
        // Invalid address, just remove the query param without storing
        const newQuery = { ...query };
        delete newQuery.refer;
        router.replace(
          {
            pathname: router.pathname,
            query: newQuery,
          },
          undefined,
          { shallow: true }
        );
      }
    }
  }, [isReady, query, router]);

  // const handleRefresh = async () => window.location.reload();

  return (
    // <PullToRefresh
    //   onRefresh={handleRefresh}
    //   isPullable={isInStandaloneMode()}
    // >
      <>
        <RestrictCountries />
        <PageTransitionLoader />
        {!isMobile && `/${ asPath.split("/")[1] }` !== RoutesURLsEnum.CREATE_BET && <DesktopNavbar />}
        {!isMobile && `/${ asPath.split("/")[1] }` === RoutesURLsEnum.CREATE_BET && <MarketCreationHeader />}
        {isMobile && `/${ asPath.split("/")[1] }` === RoutesURLsEnum.CREATE_BET && <MarketCreationHeader />}
        {/* {!isMobile && `/${ asPath.split("/")[1] }` === "/test" && <MarketCreationHeader />} */}
        {isMobile && `/${ asPath.split("/")[1] }` !== RoutesURLsEnum.CREATE_BET ? <MobileNavbarHeader /> : null}
        {/* {`/${ asPath.split("/")[1] }` !== RoutesURLsEnum.CREATE_BET ?
          <div className="flex justify-center mx-4">
            <AnimatedBox />
          </div>
        : null} */}
        <main
          id="main-container"
          className="relative !z-10 mx-auto w-full max-w-1440 px-4 pb-20 md:px-8 md:pb-0 min-h-[calc(100vh_-_13.5rem)]"
        >
          {children}
        </main>
        {/* {isMobile && <MobileNavbarFooter />} */}
        {/* <HelpLinkBox /> */}
        {/* <PWA /> */}
        <ConnectWalletModal />
        {/* {isProduction && <WalletSanctionedModal />} */}
        <ToastContainer autoClose={10000} />
        {`/${ asPath.split("/")[1] }` !== RoutesURLsEnum.CREATE_BET ? <footer className="bg-gray-100 w-full py-8 px-5">
          <div className="max-w-1440 mx-auto px-4">
            <div className="border-t border-[#D2D2D2] pt-6">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                {/* Terms and Privacy Links */}
                <div className="flex items-center justify-start">
                  <a
                    onClick={() => handleExternalRedirection("#")}
                    className="text-sm cursor-pointer text-[#929292] hover:text-black hover:underline" rel="noreferrer"
                  >
                    <Trans>
                      Terms and Conditions
                    </Trans>
                  </a>
                  <span className="mx-2 text-[#929292]">-</span>
                  <a
                    onClick={() => handleExternalRedirection("#")}
                    className="text-sm cursor-pointer text-[#929292] hover:text-black hover:underline" rel="noreferrer"
                  >
                    <Trans>
                    Privacy Policy
                  </Trans>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </footer> : null}
      </>
    // </PullToRefresh>
  );
};

export default GlobalLayout;
