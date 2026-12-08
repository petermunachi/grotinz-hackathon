import React, { useMemo } from "react";
import assert from "assert";
import Image from "next/legacy/image";
import styled from "styled-components";
import { CategoryDataI, CategoryIdEnum } from "utils/categories";
import getImageUrl from "utils/getImageUrl";

import * as S from "./StyledComponents";

interface CardBoxSkewedI {
  backgroundColor: string;
}

const SCCardBoxSkewed = styled.div<CardBoxSkewedI>`
  background: ${ (props) => props.backgroundColor };
`;

interface PropsI {
  category: CategoryDataI;
  handleSelectCategory: (chosenCategoryId: CategoryIdEnum) => void;
  featuredSubcategorySubIds?: string[];
}

const ChooseCategory = ({ category, handleSelectCategory, featuredSubcategorySubIds }: PropsI) => {
  const { id, title, subcategories, backgroundColor, overlayColor, logoImageSrc } = category;

  const subcategoryTitles = useMemo(() => {
    const subcategorySubIds = featuredSubcategorySubIds || subcategories.map(({ subid }) => subid);

    // INFO: Always filter out 'test' subcategory from category subtitle
    const filteredSubcategorySubIds = subcategorySubIds.filter((subid) => subid !== "test");

    // ToDo: Drop this and make 'other' category like the rest
    if (filteredSubcategorySubIds.length === 1 && filteredSubcategorySubIds[0] === "other") return [];
    else {
      const subcategoriesBySubId = new Map(subcategories.map(({ subid, ...rest }) => [subid, rest]));
      const subcategoryTitles = filteredSubcategorySubIds.map((subid) => {
        const subcategory = subcategoriesBySubId.get(subid);
        assert(subcategory, `No subcategory with subid ${ subid }`);
        return subcategory.title;
      });
      return subcategoryTitles;
    }
  }, []);

  const isOther = id === "other";

  return (
    <li>
      <S.Button type="button" overlayColor={overlayColor} onClick={() => handleSelectCategory(id)}>
        <SCCardBoxSkewed
          className="absolute bottom-0 left-1/2 z-1 h-[90%] w-full
                     -translate-x-1/2 rounded-2xl  md:skew-x-[-8deg] md:rounded-none"
          backgroundColor={backgroundColor}
        />
        {logoImageSrc ? (
          <Image
            src={getImageUrl(logoImageSrc, true)}
            className="left-[47%] !z-10 -translate-y-1/2 transition-all duration-500"
            objectFit="contain"
            layout="fill"
            loading="eager"
            alt="category-image"
          />
        ) : (
          ""
        )}
        <div
          className={`group relative z-50 flex h-full w-full flex-col
                      items-center justify-end pb-4
                      text-center text-white transition md:pr-5 ${ isOther ? "!p-0" : "" } `}
        >
          <h6
            className={`absolute top-1/2 whitespace-nowrap px-4 py-2 text-2xl font-bold
                        uppercase transition-all duration-500 group-hover:top-1/2 ${ isOther ? "" : "md:top-[80%]" }`}
          >
            {title}
          </h6>
          {subcategoryTitles?.length > 0 ? (
            <ul
              className="hidden max-w-[85%] flex-wrap items-center justify-center text-alto opacity-0 transition-all
                         duration-500 group-hover:opacity-100 md:flex"
            >
              {subcategoryTitles.map((text, i) => {
                return (
                  <li key={text} className="flex items-center">
                    <p className="pr-1 text-center text-xs">{text}</p>
                    {i !== subcategoryTitles.length - 1 && <div className="-mt-2 pr-1 text-center text-xs">.</div>}
                  </li>
                );
              })}
            </ul>
          ) : (
            ""
          )}
        </div>
      </S.Button>
    </li>
  );
};

export default ChooseCategory;
