import React, { useEffect, useState } from "react";
import sdk from "@farcaster/miniapp-sdk";
import { Trans } from "@lingui/react/macro";
import Image from "next/legacy/image";
import getImageUrl from "utils/getImageUrl";
import { isCountryBlocked } from "utils/helpers";

import FullLayoutModal from "components/shared/Modals/FullLayoutModal";

const RestrictCountries = () => {
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const verifyBlockedCountries = async () => {
      const isBlocked = await isCountryBlocked();

      if (isBlocked) {
        // Block the user
        setShowModal(true);
      } else {
        // Allow the user
        setShowModal(false);
      }
    };

    verifyBlockedCountries();
  }, []);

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

  // const handleClosePWAModal = () => {
  //   try {
  //     window.open("about:blank", "_self");
  //   } catch (err) {
  //     window.open("https://google.com", "_self");
  //   }
  // };

  // const handleGoBack = () => {
  //   try {
  //     window.open("about:blank", "_self");
  //   } catch (err) {
  //     window.open("https://google.com", "_self");
  //   }
  // };

  return (
    <>
      {showModal ? (
        <FullLayoutModal
          handleClose={() => setShowModal(false)}
          isOpen={true}
          className="text-center md:max-w-[35rem]"
          bodyClassName="overflow-auto">
          <div className="relative mx-auto h-16 w-16">
            <Image
              loading="eager"
              layout="fill"
              objectFit="contain"
              src={getImageUrl("/imgs/view-only-mode.png", true)}
              alt="Grotinz LOGO"
            />
          </div>
          <>
          <h2 className="text-center pt-3 text-xl font-bold"><Trans>
              View Mode Only
            </Trans></h2>
            <p className="p-4 text-center text-sm text-[#929292]">
              <Trans>
                You appear to be located in the United States, France or another restricted jurisdiction. Trading is not available to U.S. persons, person located in the United States, France or another restricted jurisdiction. Use of measure to circumvent or attempt to circumvent these restriction is strictly prohibited.
                See <a onClick={() => handleExternalRedirection("#")} className="hover:underline">Terms and conditions</a>.
              </Trans>
            </p>
          </>
        </FullLayoutModal>
      ) : null}
    </>
  );
};

export default RestrictCountries;
