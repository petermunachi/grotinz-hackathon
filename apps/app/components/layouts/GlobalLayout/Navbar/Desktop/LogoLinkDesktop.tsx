import React from "react";
import Image from "next/legacy/image";
import Link from "next/link";
import getImageUrl from "utils/getImageUrl";

const LogoLinkDesktop = () => {
  return (
    <Link href="/" className="w-fit flex-row items-center justify-center">
      <Image
        src={getImageUrl("/imgs/grotinz-logo.png", true)}
        alt="Logo"
        objectFit="contain"
        priority
        loading="eager"
        layout="fixed"
        width={64}
        height={64}
      />
    </Link>
  );
};

export default LogoLinkDesktop;
