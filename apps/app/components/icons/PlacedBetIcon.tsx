import React from "react";
import { IconI } from "utils/types.type";

const iconBaseClass =
  "fill-none stroke-current [stroke-miterlimit:10] stroke-2";

const PlacedBetIcon = ({ className = "" }: IconI) => {
  return (
    <svg
      id="placed_bet_icon"
      data-name="placed bet"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 35 45"
      className={className}
    >
      <g id="icons">
        <g>
          <path className={iconBaseClass} d="M1 25v5c0 2.2 4.03 4 9 4s9-1.78 9-3.98v-5.02" />
          <path className={iconBaseClass} d="M1 20v5c0 2.2 4.03 4 9 4s9-1.78 9-3.98v-5.02" />
          <path className={iconBaseClass} d="M1 30v5c0 2.2 4.03 4 9 4s9-1.8 9-4v-5" />
          <path className={iconBaseClass} d="M1 35v5c0 2.2 4.03 4 9 4s9-1.8 9-4v-5" />
          <ellipse className={iconBaseClass} cx="10" cy="20" rx="9" ry="4" />
          <path className={iconBaseClass} d="M22 28.77c.94.15 1.95.23 3 .23 4.97 0 9-1.78 9-3.98v-5.02" />
          <path className={iconBaseClass} d="M22 23.77c.94.15 1.95.23 3 .23 4.97 0 9-1.78 9-3.98v-5.02" />
          <path className={iconBaseClass} d="M22 18.77c.94.15 1.95.23 3 .23 4.97 0 9-1.78 9-3.98v-5.02" />
          <line className={iconBaseClass} x1="16" y1="10" x2="16" y2="14" />
          <path className={iconBaseClass} d="M16 5v5c0 2.2 4.03 4 9 4s9-1.78 9-3.98v-5.02" />
          <path className={iconBaseClass} d="M22 33.53c.94.15 1.95.35 3 .35 4.97 0 9-1.68 9-3.88v-5" />
          <path className={iconBaseClass} d="M22 38.53c.94.15 1.95.35 3 .35 4.97 0 9-1.68 9-3.88v-5" />
          <ellipse className={iconBaseClass} cx="25" cy="5" rx="9" ry="4" />
        </g>
      </g>
    </svg>
  );
};

export default PlacedBetIcon;