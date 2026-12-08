import React from "react";
import { IconI } from "utils/types.type";

const ChevronDown = ({ className = "", fill = "white" }: IconI) => {
  return (
    <svg viewBox="0 0 7 4" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path opacity="0.6" fillRule="evenodd" clipRule="evenodd" d="M3.5 4L7 0H0L3.5 4Z" fill={fill} />
    </svg>
  );
};

export default ChevronDown;
