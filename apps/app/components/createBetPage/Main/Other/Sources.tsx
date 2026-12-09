// import { startTransition } from "react";
// import { useLingui } from "@lingui/react/macro";
// import { useFormikContext } from "formik";

// import * as SC from "components/createBetPage/Main/StyledComponents";

// import GroupList from "../shared/GroupList";

// import { FormValuesI } from ".";

// interface SourcePropsI {
//   i: number;
//   option: any;
// }

// const Source = ({ option: source, i }: SourcePropsI) => {
//   const formik = useFormikContext<FormValuesI>();
//   const {t} = useLingui();

//   const handleSetTitleOnChange = (e: React.ChangeEvent<HTMLInputElement>, i: number) => {
//     startTransition(() => {
//       const newSources = JSON.parse(JSON.stringify(formik?.values.sources));
//       newSources[i].title = e.target.value;
//       formik.setFieldValue("sources", newSources);
//     });
//   };

//   const handleSetUrlOnChange = (e: React.ChangeEvent<HTMLInputElement>, i: number) => {
//     startTransition(() => {
//       const newSources = JSON.parse(JSON.stringify(formik?.values.sources));
//       newSources[i].url = e.target.value.trim();
//       formik.setFieldValue("sources", newSources);
//     });
//   };

//   return (
//     <>
//       <SC.Input
//         type="text"
//         placeholder={t`Insert the Title`}
//         onChange={(e) => handleSetTitleOnChange(e, i)}
//         defaultValue={source.title}
//         maxLength={30}
//         required
//       />
//       <SC.Input
//         type="text"
//         placeholder={t`Insert the link`}
//         onChange={(e) => handleSetUrlOnChange(e, i)}
//         defaultValue={source.url}
//         required
//       />
//     </>
//   );
// };

// const Sources = () => {
//   const formik = useFormikContext<FormValuesI>();
//   const {t} = useLingui();

//   return (
//     <GroupList
//       optionTitle="source"
//       setOptions={(value) => formik.setFieldValue("sources", value)}
//       options={formik?.values.sources}
//       title={t`Source of results`}
//       addButtonText={t`Sources`}
//     >
//       {/* @ts-ignore */}
//       <Sources.Source />
//     </GroupList>
//   );
// };

// Sources.Source = Source;

// export default Sources;
