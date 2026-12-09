import React, { useMemo } from "react";
import { useFormikContext } from "formik";
import { SubcategoryDataI } from "utils/categories";

import CustomSelect from "components/shared/CustomSelect";

import { FormLabel } from "../shared/FormWrapper";

import { FormValuesI } from "./index";

interface PropsI {
  subcategories: SubcategoryDataI[];
}

const EventSubcategory = ({ subcategories }: PropsI) => {
  const formik = useFormikContext<FormValuesI>();
  const selectedId = formik?.values.subcategorySubId;

  const handleOnChange = (newValue: any) => {
    formik.setFieldValue("subcategorySubId", newValue.value);
  };

  const options = useMemo(() => {
    if (subcategories) {
      const newOptions = subcategories.map((subcategory) => ({
        label: subcategory.title,
        value: subcategory.subid,
      }));
      return newOptions;
    } else return [];
  }, [subcategories]);

  const defaultValue = {
    value: selectedId,
    label: selectedId,
  };

  return (
    <CustomSelect
      name="create-bet-subcategory-select"
      options={options}
      handleOnChange={handleOnChange}
      placeholder={false}
      modalHeader="Subcategory"
      label={<FormLabel isRequired>Subcategory</FormLabel>}
      isRequired
      components={{
        Input: () => <></>,
        Control: () => <></>,
      }}
      defaultValue={defaultValue}
      buttonClassName="!w-full !bg-brightGray !border-none !text-white"
      dropDownClassName="!bg-brightGray"
      modalClassName="!h-fit"
    />
  );
};

export default EventSubcategory;
