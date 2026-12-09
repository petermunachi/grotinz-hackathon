import React from "react";
import Link from "next/link";

import * as S from "./StyledComponents";

const DirectToBetListButton = () => {
  return (
    <S.Container>
      <Link
        href="/"
        className="z-20 flex h-14 w-full items-center justify-center rounded-md bg-coolBlue px-5 font-bold uppercase text-darkGray"
      >
        Check out other live Bets
      </Link>
    </S.Container>
  );
};

export default DirectToBetListButton;
