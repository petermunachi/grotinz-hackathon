import React from "react";
import { IconI } from "utils/types.type";

const iconClassName = "fill-none stroke-current [stroke-miterlimit:10] stroke-2";
const iconSecondClassName = `${iconClassName} [stroke-linecap:round]`;

const OwnedBetsIcon = ({ className = "" }: IconI) => {
  return (
    <svg
      id="owned_bet_icon"
      data-name="owned bet"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 43"
      className={className}
    >
      <g id="icons">
        <g>
          <path className={iconClassName} d="M1 36h46v2c0 2.21-1.79 4-4 4H5c-2.21 0-4-1.79-4-4v-2Z" />
          <line className={iconClassName} x1="21" y1="39" x2="27" y2="39" />
          <path className={iconClassName} d="M4 35V13c0-1.1.9-2 2-2h3" />
          <path className={iconClassName} d="M38 11h4c1.1 0 2 .9 2 2v22" />
          <rect className={iconSecondClassName} x="12" y="1" width="23" height="30" rx="1" ry="1" />
          <path className={iconSecondClassName} d="M21 23c.41-.1 1.59-.44 2.5-.44s2.09.35 2.5.44" />
          <path
            className={iconSecondClassName}
            d="M23.5 19.2c.87.79 2.91.75 3.7.37 1.2-.59 1.8-1.59 1.8-3 0-2.74-4.89-4.67-5.5-6.58-.61 1.91-5.5 3.84-5.5 6.58 0 1.41.61 2.41 1.8 3 .78.38 2.83.42 3.7-.37Z"
          />
        </g>
      </g>
    </svg>
  );
};

export default OwnedBetsIcon;