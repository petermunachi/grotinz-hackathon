import { useRouter } from "next/router";

import { IndexableI } from "components/shared/Types.type";

const useAddFilterQueriesToURL = () => {
  const { push, query } = useRouter();

  const addFilterQueriesToURL = (optionsObj: IndexableI, queryName: string) => {
    if (!optionsObj || !queryName) return;
    let newBetStatusQuery = "";
    const newKeys = Object.keys(optionsObj).filter((key) => optionsObj[key]);

    if (newKeys?.length > 0) {
      newKeys.forEach((key) => {
        if (newBetStatusQuery) {
          newBetStatusQuery = `${ newBetStatusQuery }--${ key }`;
        } else {
          newBetStatusQuery = `${ key }`;
        }
      });
    }

    if (newBetStatusQuery) {
      push({ query: { ...query, [queryName]: newBetStatusQuery } }, undefined, { shallow: true });
    } else {
      const newQuery = { ...query };
      delete newQuery[queryName];
      push({ query: { ...newQuery } }, undefined, { shallow: true });
    }
  };

  return addFilterQueriesToURL;
};

export default useAddFilterQueriesToURL;
