// import React from "react";
// import { useLingui } from "@lingui/react/macro";
// import { useFormikContext } from "formik";

// import CustomSelect from "components/shared/CustomSelect";

// import { FormValuesI, VisibilityEnum } from ".";

// const SelectVisibility = () => {
//   const formik = useFormikContext<FormValuesI>();
//   const selectedVisibility = formik?.values.visibility;
//   const {t} = useLingui();

//   const handleOnChange = (newValue: any) => {
//     formik.setFieldValue("visibility", newValue.value);
//   };

//   const defaultValue = {
//     value: selectedVisibility,
//     label: selectedVisibility,
//   };

//   const visibilityOptions = [
//     {
//       label: VisibilityEnum.PUBLIC,
//       value: VisibilityEnum.PUBLIC,
//     },
//     {
//       label: VisibilityEnum.PRIVATE,
//       value: VisibilityEnum.PRIVATE,
//     },
//   ];

//   return (
//     <CustomSelect
//       options={visibilityOptions}
//       name="bet-visibility-select"
//       handleOnChange={handleOnChange}
//       defaultValue={defaultValue}
//       modalHeader={t`Visibility`}
//       isRequired
//       components={{
//         Input: () => <></>,
//         Control: () => <></>,
//       }}
//       buttonClassName="!w-full !bg-brightGray !border-none"
//       dropDownClassName="!bg-brightGray !border-none"
//       modalClassName="!h-fit"
//     />
//   );
// };

// export default SelectVisibility;
