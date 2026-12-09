import { useEffect, useState } from "react";
import { BiSearch } from "react-icons/bi";
import { useLingui } from "@lingui/react/macro";
import useGetBetListReducer from "hooks/useGetBetListReducer";
import { useRouter } from "next/router";
import { useAppSelector } from "redux/store";
import styled from "styled-components";
import { onEnterKey } from "utils/helpers";

const SCInputWrapper = styled.div`
  & > input[type="search"]::-webkit-search-cancel-button {
    -webkit-appearance: none;
    height: 1.5rem;
    width: 1.5rem;
    margin-left: 0.25rem;
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23777'><path d='M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z'/></svg>");
    opacity: 0.8;
    cursor: pointer;

    &:hover {
      opacity: 1;
    }
  }
`;

interface PropsI {
  handleSearch: (searchText: string) => void;
}

function SearchInput ({ handleSearch }: PropsI) {
  const { push, query, isReady } = useRouter();
  const reducerBetList = useGetBetListReducer();
  const searchText = useAppSelector((state) => state[reducerBetList?.title].searchText);
  const [searchWord, setSearchWord] = useState<string>("");
  const {t} = useLingui();

  const handleSearchText = () => handleSearch(searchWord);

  useEffect(() => {
    if (isReady) {
      const newQuery = query;
      if (searchText && query.search_text !== searchText) {
        push({ query: { ...newQuery, search_text: searchText } }, undefined, { shallow: true });
      } else if (!searchText && query.search_text) {
        if (newQuery.search_text) delete newQuery.search_text;
        push({ query: { ...newQuery } }, undefined, { shallow: true });
      }
    }
  }, [isReady, searchText]);

  return (
    <SCInputWrapper className="mx-4 mb-5 flex items-center overflow-hidden rounded-md border border-solid border-boulder !bg-gunmetal">
      <input
        type="search"
        placeholder={t`Search...`}
        className="h-10 w-full rounded-bl-md rounded-tl-md border-none bg-transparent pl-4
                   text-base font-normal text-deepGray outline-none transition-all placeholder:text-opacity-50"
        onChange={(e) => setSearchWord(e.target.value)}
        onKeyDown={(e) => onEnterKey(e, handleSearchText)}
      />
      <button
        type="button"
        className="flex h-10 w-12 cursor-pointer items-center justify-center rounded-br-md
                   rounded-tr-md opacity-75 transition-all hover:opacity-90"
        onClick={handleSearchText}
      >
        <BiSearch size={20} color="white" />
      </button>
    </SCInputWrapper>
  );
}

export default SearchInput;
