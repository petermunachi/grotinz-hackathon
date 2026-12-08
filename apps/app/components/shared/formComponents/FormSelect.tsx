import React from "react";

import CustomSelect, { CustomSelectPropsI } from "components/shared/CustomSelect";

const FormSelect = (props: CustomSelectPropsI) => {
  return (
    <CustomSelect
      components={{
        Input: () => <></>,
        Control: () => <></>,
      }}
      buttonClassName="!w-full !text-base !h-full"
      dropDownClassName="!text-base"
      modalClassName="!h-fit"
      wrapperClassName="w-full"
      isWhite
      {...props}
    />
  );
};

export default FormSelect;
