import { useMemo } from "react";
import Link from "next/link";
import { completedStatuses } from "redux/shared/reducer/utils";
import { handleSetBetState } from "utils/betState";
import { getKnownCategoryTitle } from "utils/categories";
import { toFixedIfNecessary } from "utils/helpers";
import { VirtualMarketPlusOptionalBetCommitmentInfoI } from "utils/types.type";

import BetStatusIcon from "../../shared/BetStatusIcon";
import BetPlacedStatus from "../BetPlacedStatus";

import Opponents from "./Opponents";

interface PropsI {
  betsList: VirtualMarketPlusOptionalBetCommitmentInfoI;
}

const Bet = ({ betsList }: PropsI) => {
  const { virtualMarket: vf } = betsList;
  const { commitment } = betsList;
  const { status } = useMemo(() => handleSetBetState(vf), [vf]);

  const categoryId = vf.subcategory.category.id;

  const categoryTitle = useMemo(() => getKnownCategoryTitle(categoryId) || categoryId, []);

  return (
    <tr className="z-10 m-auto block w-full">
      <Link
        href={`/m/${vf.intId}`}
        className="[box-shadow:0px 0px 8px -2px #fff] relative block rounded-md bg-quaternary p-4 text-center backdrop-blur"
      >
        <h6 className="mb-8 w-full break-words">{vf.title}</h6>
        <section>
          <Opponents opponents={vf.opponents} />
        </section>
        <footer className="mt-6 grid h-9 grid-cols-3 items-center gap-4">
          <p className="overflow-hidden text-ellipsis whitespace-nowrap text-sm">{categoryTitle}</p>
          <p className="overflow-hidden text-ellipsis whitespace-nowrap text-sm">
            {toFixedIfNecessary(vf?.totalSupply, false)} {vf?.paymentToken.symbol}
          </p>
          {commitment && completedStatuses.includes(status) ? (
            <BetPlacedStatus commitment={commitment} />
          ) : (
            <BetStatusIcon status={status} />
          )}
        </footer>
      </Link>
    </tr>
  );
};

export default Bet;
