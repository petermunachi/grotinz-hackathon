import { useEffect, useState } from "react";
import { useLingui } from "@lingui/react/macro";
import useAddFilterQueriesToURL from "hooks/useAddFilterQueriesToURL";
import useGetBetListReducer from "hooks/useGetBetListReducer";
import { useAppSelector } from "redux/store";
import { SubcategoryDataI } from "utils/categories";
import { isTestModeActivated } from "utils/helpers";

import Checkbox from "components/shared/CheckBox/CheckBox";

import FilterBox from "../FilterBox";

interface PropsI {
  isOpen: boolean;
  handleFilterSubcategoriesId: (selectedSubcategoriesId: any[]) => void;
  handleToggleCategoryOpen: () => void;
  subcategories: SubcategoryDataI[];
  title: string;
  hasCategoryCheckBox?: boolean;
}

const Category = ({
  isOpen,
  handleToggleCategoryOpen,
  handleFilterSubcategoriesId,
  title,
  subcategories,
  hasCategoryCheckBox = false
}: PropsI) => {
  const [isCategoryChecked, setIsCategoryChecked] = useState<boolean>(false);
  const [categorySubCatIds, setCategorySubCatIds] = useState<string[]>([]);
  const changeFilterQueriesToURL = useAddFilterQueriesToURL();
  const { title: ReducerTitle } = useGetBetListReducer();
  const { allSubcategoriesObj } = useAppSelector((state) => state[ReducerTitle]);

  const isTestMode = isTestModeActivated();
  const {t} = useLingui();

  const handleToggleCategoryCheckBox = () => {
    const newAllSc = { ...allSubcategoriesObj };
    if (!isTestMode) {
      const testSubcategoriesId = Object.keys(newAllSc).filter((key) => key.includes("test"));
      testSubcategoriesId.forEach((testId) => delete newAllSc[testId]);
    }

    // Every subcategory of this category is checked or unchecked
    categorySubCatIds?.forEach((scId) => (newAllSc[scId] = !isCategoryChecked));
    changeFilterQueriesToURL(newAllSc, "subcategory");

    // Based on the new selected subcategories, get the active subcategories ids array
    const activeSubCatIds = Object.keys(newAllSc).filter((key) => newAllSc[key]);
    handleFilterSubcategoriesId(activeSubCatIds);
  };

  const handleToggleSubcategory = (id: string) => {
    const newAllSubcategories = { ...allSubcategoriesObj, [id]: !allSubcategoriesObj[id] };
    const activeSubCatIds = Object.keys(newAllSubcategories).filter((key) => newAllSubcategories[key]);
    handleFilterSubcategoriesId(activeSubCatIds);
    changeFilterQueriesToURL(newAllSubcategories, "subcategory");
  };

  useEffect(() => {
    if (subcategories) {
      let newCategorySubCatIds = subcategories?.map((sc) => sc.id);

      if (!isTestMode) newCategorySubCatIds = [...newCategorySubCatIds.filter((scId) => !scId.includes("test"))];
      setCategorySubCatIds(newCategorySubCatIds);

      const isCategoryChecked = newCategorySubCatIds.filter((scId) => allSubcategoriesObj[scId])?.length === newCategorySubCatIds?.length;
      setIsCategoryChecked(isCategoryChecked);
    }
  }, [subcategories, isTestMode, allSubcategoriesObj]);


  return (
    <FilterBox
      title={hasCategoryCheckBox ? title : t`Subcategories`}
      isOpen={isOpen}
      onClick={handleToggleCategoryOpen}
      hasCheckBox={hasCategoryCheckBox}
      isChecked={isCategoryChecked}
      handleToggleCheckbox={handleToggleCategoryCheckBox}
    >
      <ul>
        {
          subcategories?.length > 0 ? (
            subcategories
              .filter(({ subid }) => isTestMode || subid !== "test")
              .map((sc: SubcategoryDataI) => (
                <li key={sc.id} className="flex w-full items-center">
                  <label className="flex w-full cursor-pointer items-center p-4">
                    <div className="mr-3 w-2 border border-solid border-coolBlue" />
                    <Checkbox
                      key={sc.title}
                      onChange={() => handleToggleSubcategory(sc.id)}
                      value={allSubcategoriesObj[sc.id]}
                      name={sc.id}
                      title={sc.title}
                      color={'deepGray'}
                    />
                    <span className="ml-3 text-sm text-white">{sc.title}</span>
                  </label>
                </li>
              ))
          ) : ""
        }
      </ul>
    </FilterBox>
  );
};

export default Category;
