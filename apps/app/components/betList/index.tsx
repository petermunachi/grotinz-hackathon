import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAppDispatch } from "redux/store";
import { CATEGORIES } from "utils/categories";
import { RoutesURLsEnum } from "utils/routes.type";

import BetListPageLayout from "components/layouts/BetListLayout";

import getBetListData from "./ducks/thunk";
import { actions } from "./ducks";

const BetListComponent = () => {
  const dispatch = useAppDispatch();
  const { isReady, asPath } = useRouter();

  useEffect(() => {
    if (isReady) {
      const currentPath = `/${ asPath.split("/")[1].split("?")[0] }`;
      const category = [
        RoutesURLsEnum.POLITICS,
        RoutesURLsEnum.SPORTS,
        RoutesURLsEnum.CRYPTO,
        RoutesURLsEnum.OTHER,
      ].find((categoryURL) => categoryURL === currentPath);

      if (category) dispatch(getBetListData({ action: actions.setSelectedCategoryId([category.replace("/", "")]) }));
      else {
        const categoryIds = Object.keys(CATEGORIES);
        dispatch(getBetListData({
          action: [
            actions.setSelectedCategoryId(categoryIds),
            actions.setSelectedSubcategoryIds([])
          ]
        }));
      }

    }
  }, [isReady]);

  return (
    <BetListPageLayout />
  );
};

export default BetListComponent;
