import { BiSearch } from "react-icons/bi";
import { IoMdClose } from "react-icons/io";
import { Trans } from "@lingui/react/macro";
import useGetBetListReducer from "hooks/useGetBetListReducer";
import { useAppSelector } from "redux/store";

interface BadgePropsI {
  children: React.ReactNode;
  isShow: boolean;
  onClick: () => void;
}

const Badge = ({ children, isShow, onClick }: BadgePropsI) => {
  return (
    <div
      className={`flex gap-2 rounded-md bg-coolBlue
                  px-3 py-2 text-sm text-white ${ isShow ? "" : "hidden" }`}
    >
      <p className="flex items-center gap-2 text-ellipsis whitespace-nowrap">{children}</p>
      <button
        type="button"
        title="Badge Button"
        className="flex items-center justify-center opacity-75 transition-all hover:opacity-90"
        onClick={onClick}
      >
        <IoMdClose size={18} color="white" />
      </button>
    </div>
  );
};

interface PropsI {
  handleClearFilters: () => void;
  handleClearSearch: () => void;
}

const FiltersBadge = ({ handleClearFilters, handleClearSearch }: PropsI) => {
  const reducerBetList = useGetBetListReducer();

  const { searchText = "", allSubcategoriesObj, shownFilteredBetStatuses } = useAppSelector((state) => state[reducerBetList?.title]);
  // @ts-ignore
  const paidOutStatus = useAppSelector((state) => state[reducerBetList.title]?.paidOutStatus) || {};

  const allFilters: any = { ...allSubcategoriesObj, ...shownFilteredBetStatuses, ...paidOutStatus };
  const allActiveFilters = Object.keys(allFilters).filter((key) => allFilters[key]);
  const showSearchText = Boolean(searchText);

  return (
    <div className="m-4 mt-0 flex flex-wrap items-center gap-2 md:m-0">
      <Badge isShow={allActiveFilters?.length > 0} onClick={handleClearFilters}>
        <Trans>
          <span>{allActiveFilters.length}</span> Filters On
        </Trans>
      </Badge>
      <Badge isShow={showSearchText} onClick={handleClearSearch}>
        <>
          <BiSearch size={16} />
          {searchText}
        </>
      </Badge>
    </div>
  );
};

FiltersBadge.Badge = Badge;

export default FiltersBadge;
