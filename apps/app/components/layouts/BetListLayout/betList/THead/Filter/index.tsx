import { useEffect, useState } from "react";
import useGetBetListReducer from "hooks/useGetBetListReducer";
import useGetPage from "hooks/useGetPage";
import useResponsive from "hooks/useResponsive";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "redux/store";
// import { categoriesArr } from "utils/categories";
import { BetStatusEnum, ShownFilteredBetStatusesEnum } from "utils/types.type";
import { useAccount } from "wagmi";

import { PaidOutStatusI } from "components/betsPlacedPage/ducks";
import { initialPaidOutStatus } from "components/betsPlacedPage/ducks";
import { IndexableI } from "components/shared/Types.type";

// import Category from "./Categories/Category";
import BetStatus from "./BetStatus";
// import Categories from "./Categories";
import FilterContainer from "./FilterContainer";
import FiltersBadge from "./FiltersBadge";
import PaidStatus from "./PaidStatus";
import SearchInput from "./SearchInput";

export interface DropDownSectionOpenI {
  categories: boolean;
  betStatus: boolean;
  paidStatus: boolean;
}

export const initialState = {
  categories: false,
  betStatus: false,
  paidStatus: false,
};

const handleGetFilterTypesOptions = (filterQuery: string) => filterQuery.split("--");

const Filter = () => {
  const [isFilterSectionOpen, setIsFilterSectionOpen] = useState<DropDownSectionOpenI>(initialState);
  const { title, actions, getData } = useGetBetListReducer();
  const dispatch = useAppDispatch();
  const { push, query, isReady, /* asPath */ } = useRouter();
  const { isBetsPlaced } = useGetPage();
  const { isMobile } = useResponsive();
  const { address } = useAccount();

  const {
    searchText,
    // @ts-ignore
    paidOutStatus,
    selectedSubcategoriesId,
    filteredBetStatuses
  } = useAppSelector((state) => state[title]);

  // const currentPath = `${ asPath.split("/")[1].split("?")[0] }`;

  // const pageCategory = useMemo(() => {
  //   return categoriesArr.find((category) => category.id === currentPath);
  // }, [currentPath]);

  const handleFilterByBetStatuses = (inputFilteredBetStatuses: BetStatusEnum[]) => {
    // @ts-ignore
    dispatch(getData({ action: actions?.setFilteredBetStatuses(inputFilteredBetStatuses), address }));
  };

  const handleSelectedSubcategoriesId = (newSelectedSubcategories: string[]) => {
    // @ts-ignore
    dispatch(getData({ action: actions?.setSelectedSubcategoryIds(newSelectedSubcategories), address }));
  };

  const handleClearFilters = () => {
    // @ts-ignore
    dispatch(getData({ action: actions?.setClearFilters(null), address }));

    const newQuery = { ...query };
    if (newQuery.subcategory) delete newQuery.subcategory;
    if (newQuery.bet_status) delete newQuery.bet_status;
    if (newQuery.paid_out_status) delete newQuery.paid_out_status;

    push({ query: { ...newQuery } }, undefined, { shallow: true });
  };

  const handleSearchText = (text?: string) => {
    if (text && text !== searchText) {
      // @ts-ignore
      dispatch(getData({ action: actions?.setSearchText(text), address }));
    }
    else if (!text) {
      // @ts-ignore
      dispatch(getData({ action: actions?.setSearchText(""), address }));
    }

    let newQuery = { ...query };
    if (text && text !== searchText) {
      newQuery = { ...newQuery, search_text: text };
      push({ query: { ...newQuery } }, undefined, { shallow: true });
    } else if (searchText && !text) {
      delete newQuery.search_text;
      push({ query: { ...newQuery } }, undefined, { shallow: true });
    }
  };

  const handleClearSearch = () => {
    // @ts-ignore
    dispatch(getData({ action: actions?.setClearSearch(null), address }));
    const newQuery = { ...query };
    if (newQuery.search_text) delete newQuery.search_text;
    push({ query: { ...newQuery } }, undefined, { shallow: true });
  };

  const handleFilterByPaidOutStatus = (newPaidOutStatus?: PaidOutStatusI) => {
    // @ts-ignore
    dispatch(getData({ action: actions?.setSelectPaidOutStatus(newPaidOutStatus), address }));
  };

  // INFO: This is triggered initially to set the filters of the list according to the url query
  useEffect(() => {
    if (isReady) {
      const newQuery = { ...query };
      if (newQuery.search_text) {
        handleSearchText(newQuery.search_text as string);
      }
      if (newQuery.subcategory) {
        const newSubcategories = handleGetFilterTypesOptions(newQuery.subcategory as string);
        handleSelectedSubcategoriesId(newSubcategories);
      }
      if (newQuery.paid_out_status && paidOutStatus) {
        const newPaidOutStatus = { ...initialPaidOutStatus };
        const paidOutStatusArr = handleGetFilterTypesOptions(newQuery.paid_out_status as string);
        paidOutStatusArr.forEach((thePaidOutStatus) => {
          (newPaidOutStatus as IndexableI)[thePaidOutStatus] = true;
        });
        handleFilterByPaidOutStatus(newPaidOutStatus);
      }
      if (newQuery.bet_status) {
        const filteredBetStatusesArr = handleGetFilterTypesOptions(newQuery.bet_status as string) as ShownFilteredBetStatusesEnum[];
        let newFilteredBetStatuses: BetStatusEnum[];
        if (filteredBetStatusesArr.includes(ShownFilteredBetStatusesEnum.COMPLETED)) {
          newFilteredBetStatuses = filteredBetStatusesArr.filter((betStatus) => betStatus !== ShownFilteredBetStatusesEnum.COMPLETED) as unknown as BetStatusEnum[];
          newFilteredBetStatuses = [...newFilteredBetStatuses, BetStatusEnum.RESOLVED, BetStatusEnum.CANCELLED, BetStatusEnum.UNRESOLVED] as BetStatusEnum[];
        } else newFilteredBetStatuses = [...filteredBetStatusesArr as unknown as BetStatusEnum[]];
        handleFilterByBetStatuses(newFilteredBetStatuses);
      }
    }
  }, [isReady]);

  useEffect(() => {
    if (isReady) {
      if (!query.search_text && searchText) {
        handleSearchText("");
      }
      if (!query.subcategory && selectedSubcategoriesId?.length > 0) {
        handleSelectedSubcategoriesId([]);
      }
      if (!query.paid_out_status && paidOutStatus) {
        handleFilterByPaidOutStatus(initialPaidOutStatus);
      }
      if (!query.bet_status && filteredBetStatuses?.length > 0) {
        handleFilterByBetStatuses([]);
      }
    }
  }, [isReady, query]);

  return (
    <>
      <FilterContainer setIsFilterSectionOpen={setIsFilterSectionOpen}>
        <>
          {isMobile && (
            <FiltersBadge
              handleClearFilters={handleClearFilters}
              handleClearSearch={handleClearSearch}
            />
          )}
          <SearchInput handleSearch={handleSearchText} />
          <ul className="relative h-full cursor-pointer gap-5 overflow-auto">
            {/* {pageCategory ? (
              <Category
                handleFilterSubcategoriesId={handleSelectedSubcategoriesId}
                isOpen={isFilterSectionOpen?.categories}
                title={pageCategory.title}
                subcategories={pageCategory.subcategories}
                handleToggleCategoryOpen={() => {
                  setIsFilterSectionOpen((prevState) => ({
                    categories: !prevState?.categories,
                    betStatus: false,
                    paidStatus: false,
                  }));
                }}
              />
            ) : (
              <Categories
                handleFilterSubcategoriesId={handleSelectedSubcategoriesId}
                isOpen={isFilterSectionOpen.categories}
                setIsFilterSectionOpen={setIsFilterSectionOpen}
              />
            )} */}
            <BetStatus
              handleFilterBetStatuses={handleFilterByBetStatuses}
              isOpen={isFilterSectionOpen?.betStatus}
              setIsFilterSectionOpen={setIsFilterSectionOpen}
            />
            {isBetsPlaced && actions?.setSelectPaidOutStatus && (
              <PaidStatus
                handleFilterByPaidOutStatus={handleFilterByPaidOutStatus}
                isOpen={isFilterSectionOpen?.paidStatus}
                setIsFilterSectionOpen={setIsFilterSectionOpen}
              />
            )}
          </ul>
        </>
      </FilterContainer>
      {!isMobile && (
        <FiltersBadge
          handleClearFilters={handleClearFilters}
          handleClearSearch={handleClearSearch}
        />
      )}
    </>
  );
};

export default Filter;
