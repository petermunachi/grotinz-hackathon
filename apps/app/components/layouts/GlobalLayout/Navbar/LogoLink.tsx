import React from "react";
import Image from "next/legacy/image";
import Link from "next/link";
import getImageUrl from "utils/getImageUrl";

const LogoLink = () => {
  return (
    <div className="h-full items-center justify-center md:mr-4">
      <Link href="/" className="flex items-center justify-center">
        <Image
          src={getImageUrl("/imgs/grotinz-logo.png", true)}
          alt="Logo"
          width={60}
          height={50}
          priority
          loading="eager"
          className="rounded-full object-contain"
        />
      </Link>
    </div>
  );
};

export default LogoLink;
