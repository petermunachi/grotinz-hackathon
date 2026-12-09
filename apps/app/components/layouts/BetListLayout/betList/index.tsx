import React from "react";
import useResponsive from "hooks/useResponsive";

import TBody from "./TBody";
import THead from "./THead";

const BetList = () => {
  const { isMobile } = useResponsive();

  return (
    <table className="block h-full border-collapse text-deepGray">
      {!isMobile && <THead />}
      <TBody />
    </table>
  );
};

export default BetList;
