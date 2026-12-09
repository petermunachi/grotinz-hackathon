import React, { useEffect,useState } from "react";
import { useRouter } from "next/router";

import LogoLink from "components/layouts/GlobalLayout/Navbar/LogoLink";

const MarketCreationHeader = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 flex w-full items-center justify-center transition-all duration-300 ease-in-out ${
        isScrolled ? "py-0" : "py-1"
      }`}
    >
      <div
        className={`relative flex h-[5.5rem] w-full max-w-1440 items-center justify-between px-4 py-4 transition-all duration-300 ease-in-out md:px-8 ${
          isScrolled
            ? "mx-4 rounded-full bg-[#FAFAFA]/80 shadow-sm backdrop-blur-sm"
            : "bg-transparent"
        }`}
      >
        <nav>
          <ul className="flex items-center gap-1 lg:gap-2">
            <li>
              <LogoLink />
            </li>
          </ul>
        </nav>
        <div className="relative flex h-full items-center gap-5 py-2">
          <button 
            className="font-semibold text-base rounded-full bg-transparent border border-stateSoft/15 shadow-sm backdrop-blur-sm px-4 py-2"
            onClick={() => router.push('/')}
          >
            Save & exit
          </button>
        </div>
      </div>
    </header>
  );
};

export default MarketCreationHeader;