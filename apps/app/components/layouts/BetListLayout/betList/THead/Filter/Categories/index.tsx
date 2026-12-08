import { useState } from "react";
import { useLingui } from "@lingui/react/macro";
import { categoriesArr } from "utils/categories";
import { CategoryDataI } from "utils/categories";

import FilterBox from "../FilterBox";
import { DropDownSectionOpenI } from "..";

import Category from "./Category";

interface IsSubcategoryOpenI {
  [key: string]: boolean;
}

interface PropsI {
  handleFilterSubcategoriesId: (selectedSubcategoriesId: any[]) => void;
  isOpen: boolean;
  setIsFilterSectionOpen: React.Dispatch<React.SetStateAction<DropDownSectionOpenI>>;
}

let initialIsSubcategoryOpen = {};
categoriesArr.forEach((subcategory) => {
  initialIsSubcategoryOpen = { ...initialIsSubcategoryOpen, [subcategory?.title]: false };
});

const Categories = ({ isOpen, setIsFilterSectionOpen, handleFilterSubcategoriesId }: PropsI) => {
  const [isCategoryOpen, setIsCategoryOpen] = useState<IsSubcategoryOpenI>(initialIsSubcategoryOpen);
  const {t} = useLingui();

  const handleToggle = () => {
    setIsFilterSectionOpen((prevState) => ({
      categories: !prevState?.categories,
      betStatus: false,
      paidStatus: false,
    }));
  };

  const handleToggleCategory = (optionTitle: string) => {
    setIsCategoryOpen((prevState) => ({ ...initialIsSubcategoryOpen, [optionTitle]: !prevState[optionTitle] }));
  };

  return (
    <FilterBox title={t`Categories`} isOpen={isOpen} onClick={handleToggle}>
      <ul>
        {categoriesArr?.length > 0
          ? categoriesArr.map((category: CategoryDataI) => (
            <li key={category.id} className="border-b border-white/40">
              <Category
                handleFilterSubcategoriesId={handleFilterSubcategoriesId}
                subcategories={category.subcategories}
                title={category.title}
                isOpen={isCategoryOpen[category?.title]}
                handleToggleCategoryOpen={() => handleToggleCategory(category?.title)}
                hasCategoryCheckBox
              />
            </li>
          ))
          : ""}
      </ul>
    </FilterBox>
  );
};

export default Categories;
