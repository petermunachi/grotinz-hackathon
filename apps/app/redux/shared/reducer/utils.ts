import { VirtualMarketStateEnum } from "lib/graph";
import { getKnownSubcategories, getKnownSubcategoryIds } from "utils/categories";
import { BetStatusEnum, DirectionsEnum } from "utils/types.type";

import { BetListReducerI } from "components/betList/ducks";
import { PlacedBetsReducerI } from "components/betsPlacedPage/ducks";
import { OwnedBetListReducerI } from "components/ownedBetsPage/ducks";


export const completedStatuses = [
  BetStatusEnum.CANCELLED,
  BetStatusEnum.UNRESOLVED,
  BetStatusEnum.RESOLVED
];

export const handleCheckIfStatusIsComplete = (betStatus: BetStatusEnum) => {
  return completedStatuses.includes(betStatus);
 };

export type ReduxStateI = OwnedBetListReducerI | BetListReducerI | PlacedBetsReducerI;

 export const goToFirstPage = (state: ReduxStateI) => {
   state.pageNumber = 0;
   state.currentBets = [];
 };

 export const getVfState = (statuses: BetStatusEnum[]): VirtualMarketStateEnum[] => {
   const newVFState: VirtualMarketStateEnum[] = [];

   statuses.map((activeStatus) => {
     switch (activeStatus) {
       case BetStatusEnum.LIVE:
         newVFState.push(VirtualMarketStateEnum.Active_ResultNone);
         break;
       case BetStatusEnum.AWAITING_RESULT:
         newVFState.push(
           VirtualMarketStateEnum.Active_ResultSet,
           VirtualMarketStateEnum.Active_ResultChallenged,
           VirtualMarketStateEnum.Active_ResultNone
         );
         break;
       case BetStatusEnum.CHALLENGE_PERIOD:
         newVFState.push(VirtualMarketStateEnum.Active_ResultSet);
         break;
       default:
         newVFState.push(
           VirtualMarketStateEnum.Claimable_Payouts,
           VirtualMarketStateEnum.Claimable_Refunds_Flagged,
           VirtualMarketStateEnum.Claimable_Refunds_ResolvableNever,
           VirtualMarketStateEnum.Claimable_Refunds_ResolvedNoWinners
         );
         break;
     }
   });

   return newVFState;
 };

 export const toggleSortDirection = (currentDir: DirectionsEnum | null) => {
   return currentDir === DirectionsEnum.ASCEND ? DirectionsEnum.DESCEND : DirectionsEnum.ASCEND;
 };

 export const initialSubcategories = getKnownSubcategories();
 export const initialSubcategoryIds = getKnownSubcategoryIds();
