import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { RoutesURLsEnum } from "utils/routes.type";

import { actions as betsListActions } from "components/betList/ducks";
import getBetListData from "components/betList/ducks/thunk";
import { actions as betsPlacedListActions } from "components/betsPlacedPage/ducks";
import getBetPlacedData from "components/betsPlacedPage/ducks/thunk";
import { actions as ownedBetsListActions } from "components/ownedBetsPage/ducks";
import getOwnedBetsData from "components/ownedBetsPage/ducks/thunk";

type ActionsUnion =
  | typeof betsListActions
  | typeof betsPlacedListActions
  | typeof ownedBetsListActions;

type ReducerConfig = {
  title: "betListReducer" | "betPlacedReducer" | "ownedBetReducer";
  actions: ActionsUnion & Record<string, unknown>;
  getData:
    | typeof getBetListData
    | typeof getBetPlacedData
    | typeof getOwnedBetsData;
};

const obj: ReducerConfig[] = [
  {
    title: "betListReducer",
    actions: betsListActions as ActionsUnion & Record<string, unknown>,
    getData: getBetListData,
  },
  {
    title: "betPlacedReducer",
    actions: betsPlacedListActions as ActionsUnion & Record<string, unknown>,
    getData: getBetPlacedData,
  },
  {
    title: "ownedBetReducer",
    actions: ownedBetsListActions as ActionsUnion & Record<string, unknown>,
    getData: getOwnedBetsData,
  },
];

const getListReduxReducer = (path: string): ReducerConfig => {
  switch (`/${ path.split("/")[1] }`) {
    case RoutesURLsEnum.HOME:
      return obj[0];
    case RoutesURLsEnum.BETS_PLACED:
      return obj[1];
    case RoutesURLsEnum.OWNED_BETS:
      return obj[2];
    default:
      return obj[0];
  }
};

const useGetBetListReducer = (path?: string) => {
  const router = useRouter();
  const { asPath: routerAsPath, isReady } = router;

  const asPath = path ?? routerAsPath;

  const [reducerBetList, setReducerBetList] = useState<ReducerConfig>(() => getListReduxReducer(asPath));

  useEffect(() => {
    if (isReady) {
      const newReducerBetList = getListReduxReducer(asPath);
      setReducerBetList(newReducerBetList);
    }
  }, [isReady, asPath]);

  return reducerBetList;
};

export default useGetBetListReducer;
