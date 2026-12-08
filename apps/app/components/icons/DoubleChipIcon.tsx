import React from "react";
import { IconI } from "utils/types.type";

const iconClassName = "fill-none stroke-white [stroke-miterlimit:10] stroke-2";

const DoubleChipIcon = ({ className = "" }: IconI) => {
  return (
    <svg
      id="double_chip_icon"
      data-name="double chip"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 57.56 57.49"
      className={className}
    >
      <g id="icons">
        <g>
          <path
            className={iconClassName}
            d="m15.17,41.87c-2.57-.88-5.02-2.28-7.17-4.21C-.64,29.92-1.39,16.65,6.35,8s21.01-9.39,29.65-1.66c2.78,2.48,4.74,5.54,5.87,8.83"
          />
          <path
            className={iconClassName}
            d="m14.87,34.05c-.77-.46-1.51-1-2.2-1.62-5.76-5.15-6.26-14-1.1-19.77s14-6.26,19.77-1.1c.97.86,1.78,1.83,2.45,2.87"
          />
          <line className={iconClassName} x1="35.98" y1="6.33" x2="31.32" y2="11.55" />
          <line className={iconClassName} x1="7.99" y1="37.64" x2="12.65" y2="32.42" />
          <line className={iconClassName} x1="7.99" y1="37.64" x2="12.65" y2="32.42" />
          <line className={iconClassName} x1="2.05" y1="28.56" x2="8.91" y2="26.3" />
          <line className={iconClassName} x1="1.44" y1="17.71" x2="8.52" y2="19.18" />
          <line className={iconClassName} x1="6.33" y1="7.99" x2="11.55" y2="12.65" />
          <line className={iconClassName} x1="15.44" y1="2.05" x2="17.7" y2="8.91" />
          <line className={iconClassName} x1="26.3" y1="1.44" x2="24.82" y2="8.52" />
          <g>
            <circle className={iconClassName} cx="35.56" cy="35.49" r="21" />
            <circle className={iconClassName} cx="35.56" cy="35.49" r="14" />
            <line className={iconClassName} x1="35.56" y1="14.49" x2="35.56" y2="21.49" />
            <line className={iconClassName} x1="35.56" y1="56.49" x2="35.56" y2="49.49" />
            <line className={iconClassName} x1="35.56" y1="56.49" x2="35.56" y2="49.49" />
            <line className={iconClassName} x1="25.06" y1="53.68" x2="28.67" y2="47.42" />
            <line className={iconClassName} x1="17.37" y1="45.99" x2="23.63" y2="42.38" />
            <line className={iconClassName} x1="14.56" y1="35.49" x2="21.56" y2="35.49" />
            <line className={iconClassName} x1="17.37" y1="24.99" x2="23.63" y2="28.6" />
            <line className={iconClassName} x1="25.06" y1="17.3" x2="28.67" y2="23.56" />
            <line className={iconClassName} x1="46.06" y1="53.68" x2="42.44" y2="47.42" />
            <line className={iconClassName} x1="53.74" y1="45.99" x2="47.49" y2="42.38" />
            <line className={iconClassName} x1="56.56" y1="35.49" x2="49.56" y2="35.49" />
            <line className={iconClassName} x1="53.74" y1="24.99" x2="47.49" y2="28.6" />
            <line className={iconClassName} x1="46.06" y1="17.3" x2="42.44" y2="23.56" />
          </g>
        </g>
      </g>
    </svg>
  );
};

export default DoubleChipIcon;
