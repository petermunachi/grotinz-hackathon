import { useAppDispatch, useAppSelector } from "redux/store";
import { CATEGORIES, CategoryIdEnum } from "utils/categories";

import { nextStep, setCategoryId } from "components/createBetPage/ducks";

import CategoryBox from "./CategoryBox";

const ChooseCategory = () => {
  const categoryId = useAppSelector((state) => state.createBetReducer.createBetForm?.categoryId);

  const dispatch = useAppDispatch();

  const handleSelectCategory = (chosenCategoryId: CategoryIdEnum) => {
    if (chosenCategoryId !== categoryId) dispatch(setCategoryId(chosenCategoryId));
    else dispatch(nextStep(null));
  };

  return (
    <ul
      className="row-auto mt-8 flex w-full max-w-full flex-wrap
                 justify-center gap-6 px-12 md:w-11/12"
    >
      <ChooseCategory.Category
        category={CATEGORIES.sports}
        featuredSubcategorySubIds={[
          "american-football",
          "basketball",
          "combat",
          "soccer",
          "tennis",
          "cricket",
          "other",
        ]}
        handleSelectCategory={handleSelectCategory}
      />
      <ChooseCategory.Category category={CATEGORIES.politics} handleSelectCategory={handleSelectCategory} />
      <ChooseCategory.Category category={CATEGORIES.crypto} handleSelectCategory={handleSelectCategory} />
      <ChooseCategory.Category category={CATEGORIES.other} handleSelectCategory={handleSelectCategory} />
    </ul>
  );
};

ChooseCategory.Category = CategoryBox;

export default ChooseCategory;
