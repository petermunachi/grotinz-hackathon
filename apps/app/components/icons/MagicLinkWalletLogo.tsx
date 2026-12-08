import React from "react";
import { IconI } from "utils/types.type";

const MagicLinkWalletLogo = ({ className = "h-7 w-7" }: IconI) => {
  return (
    <svg
      version="1.0"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16.000000 16.000000"
      preserveAspectRatio="xMidYMid meet"
      className={className}
    >
      <g transform="translate(0.000000,16.000000) scale(0.100000,-0.100000)" fill="#000000" stroke="none">
        <path d="M69 146 c0 -3 -1 -34 -2 -68 0 -45 3 -63 12 -63 17 0 19 127 2 133 -6 2 -11 1 -12 -2z" />
        <path d="M27 113 c-11 -10 -8 -61 3 -68 6 -4 10 10 10 34 0 42 -2 46 -13 34z" />
        <path d="M120 80 c0 -25 4 -39 10 -35 6 3 10 19 10 35 0 16 -4 32 -10 35 -6 4 -10 -10 -10 -35z" />
      </g>
    </svg>
  );
};

export default MagicLinkWalletLogo;
