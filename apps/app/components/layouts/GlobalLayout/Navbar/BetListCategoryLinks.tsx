import React from "react";
import { Trans } from "@lingui/react/macro";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAppDispatch } from "redux/store";
import { RoutesNamesEnum } from "utils/routes.type";

import { actions } from "components/betList/ducks";

import categoryLinks from "./categoryLinks";

const BetListCategoryLinks = () => {
  const { asPath } = useRouter();
  const dispatch = useAppDispatch();

  const pathLink = `/${ asPath.split("/")[1].split("?")[0] }`;

  const handleLinkClick = () => {
    if (pathLink === "/") return;
    else dispatch(actions.setReset(null));
  };

  const titleMap = {
    "All": <Trans>All</Trans>,
    [RoutesNamesEnum.SPORTS]: <Trans>Sports</Trans>,
    [RoutesNamesEnum.POLITICS]: <Trans>Politics</Trans>,
    [RoutesNamesEnum.CRYPTO]: <Trans>Crypto</Trans>,
    [RoutesNamesEnum.OTHER]: <Trans>Other</Trans>,
  };


  return (
    <>
      {categoryLinks.map((categoryLink) => {
        const isActive = pathLink === categoryLink.link;

        return (
          <li key={categoryLink.title}>
            <Link
              href={categoryLink.link}
              className={`flex items-center gap-2 rounded border px-2 py-2 transition-all duration-200 hover:border-white/20 lg:px-4
                          ${ isActive ? "!border-white/20 bg-quaternary" : "border-transparent hover:bg-quaternary" }`}
              onClick={handleLinkClick}
            >
              {categoryLink.icon}
              <p className="inline-block text-sm capitalize text-deepGray lg:text-base">{titleMap[categoryLink.title as keyof typeof titleMap] || categoryLink.title}</p>
            </Link>
          </li>
        );
      })}
    </>
  );
};

export default BetListCategoryLinks;
