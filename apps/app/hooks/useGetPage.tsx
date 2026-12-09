import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { RoutesURLsEnum } from "utils/routes.type";

interface ObjI {
  isBetList: boolean;
  isBetsPlaced: boolean;
  isOwnedBets: boolean;
}

const useGetPage = () => {
  const { asPath, isReady } = useRouter();
  const [page, setPage] = useState<ObjI>({
    isBetList: false,
    isBetsPlaced: false,
    isOwnedBets: false,
  });

  useEffect(() => {
    const currentPath = `/${ asPath.split("/")[1].split("?")[0] }`;
    let isBetList = false;
    [
      RoutesURLsEnum.HOME,
      RoutesURLsEnum.POLITICS,
      RoutesURLsEnum.SPORTS,
      RoutesURLsEnum.CRYPTO,
      RoutesURLsEnum.OTHER,
    ].forEach((categoryURL) => {
      if (categoryURL === currentPath) isBetList = true;
    });

    const isBetsPlaced = currentPath === RoutesURLsEnum.BETS_PLACED;
    const isOwnedBets = currentPath === RoutesURLsEnum.OWNED_BETS;

    setPage({ isBetList, isBetsPlaced, isOwnedBets });
  }, [isReady, asPath]);

  return page;
};

export default useGetPage;
