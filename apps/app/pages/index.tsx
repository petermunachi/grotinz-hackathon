import React, { useEffect } from "react";
import { useMiniKit } from '@coinbase/onchainkit/minikit';
import { Trans } from "@lingui/react/macro";
import useResponsive from "hooks/useResponsive";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAppDispatch } from "redux/store";
import { CATEGORIES } from "utils/categories";
import { RoutesURLsEnum } from "utils/routes.type";

import { actions } from "components/betList/ducks";
import getBetListData from "components/betList/ducks/thunk";
import PollsTableMobile from "components/betsPlacedPage/Mobile/PollsTableMobile";
import PollsTable from "components/betsPlacedPage/PollsTable";

const HomePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { isReady, asPath } = router;
  const { isMobile } = useResponsive();
  const { setFrameReady, isFrameReady } = useMiniKit();
  
    useEffect(() => {
      if (isReady) {
        const currentPath = `/${ asPath.split("/")[1].split("?")[0] }`;
        const category = [
          RoutesURLsEnum.POLITICS,
          RoutesURLsEnum.SPORTS,
          RoutesURLsEnum.CRYPTO,
          RoutesURLsEnum.OTHER,
        ].find((categoryURL) => categoryURL === currentPath);
  
        if (category) dispatch(getBetListData({ action: actions.setSelectedCategoryId([category.replace("/", "")]) }));
        else {
          const categoryIds = Object.keys(CATEGORIES);
          dispatch(getBetListData({
            action: [
              actions.setSelectedCategoryId(categoryIds),
              actions.setSelectedSubcategoryIds([])
            ]
          }));
        }
  
      }
    }, [asPath, dispatch, isReady]);

    useEffect(() => {
      if (!isFrameReady) setFrameReady();
    }, [isFrameReady, setFrameReady]);

  return (
    <>
      <Head>
        <title>Grotinz</title>
      </Head>
      <div className="bg-transparent text-white">
        <main>
          <section
            aria-labelledby="polls-heading"
        >
          {isMobile ? <PollsTableMobile /> : <PollsTable />}
        </section>

        <section aria-labelledby="get-started-heading" className="mt-8">
          <p id="get-started-heading" className="flex text-base rounded-2xl font-bold py-4 px-5 justify-between bg-gradient-to-r from-white via-cyan-50 to-coolBlue/30 mb-4 text-black">
            <Trans>
              Get Started and Place your Bid in {isMobile ? <br /> : ""} 2 easy steps!
              <Link href="#" target="_blank" rel="noreferrer" className={`text-coolBlue text-sm mr-2 hover:underline ${isMobile ? "whitespace-nowrap mt-4" : "mt-0.5"}`}>
                Learn More
              </Link>
            </Trans>
          </p>
        </section>
      </main>
    </div>
    </>
  );
};

export default HomePage;

