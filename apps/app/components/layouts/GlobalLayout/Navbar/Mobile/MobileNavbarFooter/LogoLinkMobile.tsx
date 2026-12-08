import React from "react";
import { Trans } from "@lingui/react/macro";
import Image from "next/legacy/image";
import Link from "next/link";
import { useRouter } from "next/router";
import getImageUrl from "utils/getImageUrl";

import HighlightedNavBox from "./HighlightedNavBox";
import FooterText from "./MobileNavItemText";

const LogoLinkMobile = () => {
  const { pathname } = useRouter();
  const isActive = pathname === "/";

  return (
    <Link href="/" className="relative h-full w-full items-center">
      <HighlightedNavBox isActive={isActive}>
        <Image
          src={getImageUrl("/imgs/grotinz-logo.png", true)}
          alt="Logo"
          objectFit="contain"
          priority
          loading="eager"
          layout="fixed"
          width={52}
          height={52}
          className={`absolute top-0 -translate-y-2 transition-all duration-500 ${ isActive ? "" : "grayscale" }`}
        />
        <FooterText><Trans>Lobby</Trans></FooterText>
      </HighlightedNavBox>
    </Link>
  );
};

export default LogoLinkMobile;
