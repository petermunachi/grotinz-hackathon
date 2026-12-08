import { useMemo } from "react";
import useResponsive from "hooks/useResponsive";
import Link from "next/link";
import { completedStatuses } from "redux/shared/reducer/utils";
import { handleSetBetState } from "utils/betState";
import { VirtualMarketPlusOptionalBetCommitmentInfoI } from "utils/types.type";

import BetStatusIcon from "../../shared/BetStatusIcon";
import OpponentsImages from "../../shared/OpponentsImages";
import BetPlacedStatus from "../BetPlacedStatus";

import Multiplier from "./Multiplier";
import PlacedBetColumn from "./PlacedBetColumn";
import Time from "./Time";
import TitleColumn from "./TitleColumn";

interface PropsI {
  betsList: VirtualMarketPlusOptionalBetCommitmentInfoI;
}

const Bet = ({ betsList }: PropsI) => {
  const { virtualMarket: vf, commitment } = betsList;
  const { opponents, intId, paymentToken, tResultSetMin } = vf;
  const { status, uiState } = useMemo(() => handleSetBetState(vf), [vf]);
  const { isLg, isXL } = useResponsive();

  let opponentsShown = isLg ? opponents.slice(0, 3) : opponents.slice(0, 4);

  if (isLg) opponentsShown = opponents.slice(0, 2);
  else if (isXL) opponentsShown = opponents.slice(0, 3);
  else opponentsShown = opponents.slice(0, 4);

  return (
    <tr
      className="m-auto z-10 h-20 text-xl block w-full hover:shadow-around-sm transition-all
                 hover:shadow-white/20  even:!bg-quaternary odd:bg-white/40 backdrop-blur border-1"
    >
      <Link
        href={`/m/${intId}`}
        className={`relative grid items-center gap-2 lg:gap-10 px-8 h-full
         ${commitment
            ? "md:grid-cols-[2fr_1fr_2fr__minmax(7rem,_1fr)_5rem] lg:grid-cols-[2fr_2fr_2fr__minmax(7rem,_1fr)_5rem]"
            : "grid-cols-[2fr_2fr_10rem__minmax(6rem,_1fr)_5rem]"
          }`}
      >
        <td className="overflow-hidden">
          <TitleColumn vf={vf} />
        </td>
        <td className="flex items-center pl-3">
          <OpponentsImages opponents={opponentsShown} />
        </td>
        {commitment ? (
          <td>
            <PlacedBetColumn
              commitment={commitment}
              uiState={uiState}
              paymentTokenSymbol={paymentToken.symbol}
            />
          </td>
        ) : (
          ""
        )}
        <td>
          <Time
            timeOfCommitment={commitment?.timeOfCommitment}
            tResultSetMin={tResultSetMin}
          />
        </td>
        {!commitment ? (
          <td>
            <Multiplier vf={vf} />
          </td>
        ) : (
          ""
        )}
        <td>
          <BetStatusIcon status={status} />
        </td>
        {commitment && completedStatuses.includes(status) ? <BetPlacedStatus commitment={commitment} /> : ""}
      </Link>
    </tr>
  );
};

export default Bet;
