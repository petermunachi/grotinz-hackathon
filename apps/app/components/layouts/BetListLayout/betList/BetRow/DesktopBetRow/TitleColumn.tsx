import { useMemo } from "react";
import assert from "assert";
import { VirtualMarket } from "lib/graph";
import { getKnownCategoryTitle } from "utils/categories";

import * as S from "./StyledComponents";

interface PropsI {
  vf: VirtualMarket;
}

const TitleColumn = ({ vf }: PropsI) => {
  assert(vf.subcategory);
  assert(vf.subcategory.slug);
  assert(vf.subcategory.category && vf.subcategory.category.id);
  const categoryId = vf.subcategory.category.id;
  // const subcategorySubid = vf.subcategory.slug;

  // ToDo: For now we simply display the id itself as the title if the category is unknown,
  // but this could be avoided if we query exclusively for VFs with a known categoryId.
  const categoryTitle = useMemo(() => getKnownCategoryTitle(categoryId) || categoryId, []);

  return (
    <>
      <S.Title>{vf.title}</S.Title>
      <p className="mt-2 text-xs text-coolBlue">{categoryTitle}</p>
    </>
  );
};

export default TitleColumn;
