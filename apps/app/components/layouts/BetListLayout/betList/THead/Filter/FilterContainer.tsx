import React, { useState } from "react";
import { BiFilterAlt } from "react-icons/bi";
import { Trans, useLingui } from "@lingui/react/macro";
import useGetBetListReducer from "hooks/useGetBetListReducer";
import useResponsive from "hooks/useResponsive";
import { useAppSelector } from "redux/store";
import { coolBlue, deepGray } from "styles/colors";

import HighlightedNavBox from "components/layouts/GlobalLayout/Navbar/Mobile/MobileNavbarFooter/HighlightedNavBox";
import MobileNavItemText from "components/layouts/GlobalLayout/Navbar/Mobile/MobileNavbarFooter/MobileNavItemText";
import DropdownBox from "components/shared/DropdownBox";
import MobileModal from "components/shared/Modals/MobileModal";

import { initialState } from ".";

export interface DropDownSectionOpenI {
  categories: boolean;
  betStatus: boolean;
  paidStatus: boolean;
}

interface ContainerPropsI {
  children: React.ReactNode | any;
  setIsFilterSectionOpen: React.Dispatch<React.SetStateAction<DropDownSectionOpenI>>;
}

const FilterContainer = ({ children, setIsFilterSectionOpen }: ContainerPropsI) => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const { isMobile } = useResponsive();

  const handleReset = () => setIsFilterSectionOpen(initialState);

  const reducerBetList = useGetBetListReducer();
  const {t} = useLingui();

  const { searchText, allSubcategoriesObj, shownFilteredBetStatuses } = useAppSelector((state) => state[reducerBetList?.title]);
  // @ts-ignore
  const paidOutStatus = useAppSelector((state) => state[reducerBetList.title]?.paidOutStatus) || {};
  const allFilters: any = { ...allSubcategoriesObj, ...shownFilteredBetStatuses, ...paidOutStatus };
  const allActiveFilters = Object.keys(allFilters).filter((key) => allFilters[key]);
  let numberOfFilters = allActiveFilters.length;
  if (searchText) numberOfFilters = numberOfFilters + 1;

  if (isMobile) {
    return (
      <>
        <button className="relative mx-auto h-full w-full" onClick={() => setIsModalOpen((prevState) => !prevState)}>
          <HighlightedNavBox isActive={isModalOpen}>
            <div className="relative">
              <BiFilterAlt color={deepGray} size={25} />
              {numberOfFilters > 0 ? (
                <div
                  className="absolute -right-1 -top-1 flex h-5
                           w-5 min-w-[1.25rem] items-center justify-center rounded-full bg-coolBlue text-xs font-bold text-deepGray"
                >
                  {numberOfFilters}
                </div>
              ) : (
                ""
              )}
            </div>
            <MobileNavItemText>
              <Trans>Filter</Trans>
            </MobileNavItemText>
          </HighlightedNavBox>
        </button>
        <MobileModal
          header={t`filter`}
          onClose={handleReset}
          isOpen={isModalOpen}
          setIsOpen={setIsModalOpen}
        >
          {children}
        </MobileModal>
      </>
    );
  } else {
    return (
      <DropdownBox
        header={t`filter`}
        dropDownClassName="w-64 cursor-default pb-7 md:w-80"
        buttonClassName="!p-0"
        onClose={handleReset}
        buttonChildren={<BiFilterAlt color={coolBlue} size={25} />}
        placement="bottom-start"
        isInitiallyMounted
      >
        {() => children}
      </DropdownBox>
    );
  }
};

export default FilterContainer;
