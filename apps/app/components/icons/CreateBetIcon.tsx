import React from "react";
import { IconI } from "utils/types.type";

const iconClassName = "fill-none stroke-black [stroke-miterlimit:10] stroke-2";

const CreateBetIcon = ({ className = "" }: IconI) => {
  return (
    <svg
      id="create_bet_icon"
      data-name="create bet"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-hidden="true"
    >
      <g id="icons">
        <g>
          <circle className={iconClassName} cx="33" cy="33" r="14" />

          <path
            className={iconClassName}
            d="m30,36h0c0,1.1.9,2,2,2h2c1.1,0,2-.9,2-2v-.56c0-.86-.55-1.63-1.37-1.9l-3.26-1.09c-.82-.27-1.37-1.04-1.37-1.9v-.56c0-1.1.9-2,2-2h2c1.1,0,2,.9,2,2h0"
          />

          <line className={iconClassName} x1="33" y1="28" x2="33" y2="25" />
          <line className={iconClassName} x1="33" y1="38" x2="33" y2="41" />
          <line className={iconClassName} x1="24" y1="33" x2="26" y2="33" />
          <line className={iconClassName} x1="40" y1="33" x2="42" y2="33" />
          <path className={iconClassName} d="m17,36.89C8,35.9,1,28.27,1,19,1,9.06,9.06,1,19,1c9.27,0,16.9,7,17.89,16" />
          <path
            className={iconClassName}
            d="m17.01,30.84c-5.68-.95-10.01-5.89-10.01-11.84,0-6.63,5.37-12,12-12,5.95,0,10.88,4.32,11.83,10"
          />

          <line className={iconClassName} x1="19" y1="1" x2="19" y2="7" />
          <line className={iconClassName} x1="31.73" y1="6.27" x2="27.49" y2="10.51" />
          <line className={iconClassName} x1="6.27" y1="31.73" x2="10.51" y2="27.49" />
          <line className={iconClassName} x1="1" y1="19" x2="7" y2="19" />
          <line className={iconClassName} x1="6.27" y1="6.27" x2="10.51" y2="10.51" />
          <path className={iconClassName} d="m10.09,40l1.38,2.68c1.27,2.46,4.29,3.44,6.75,2.17l1.78-.92" />
          <polyline className={iconClassName} points="8.81 44.05 10.09 40 14.14 41.3" />
          <path className={iconClassName} d="m43.51,17.12l.54-2.95c.49-2.72-1.31-5.32-4.02-5.81l-1.97-.36" />
          <polyline className={iconClassName} points="47 14.71 43.51 17.12 41.1 13.64" />
        </g>
      </g>
    </svg>
  );
};

export default CreateBetIcon;