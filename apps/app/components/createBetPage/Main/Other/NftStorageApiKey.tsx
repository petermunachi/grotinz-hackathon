// import React from "react";
// import { useFormikContext } from "formik";

// import * as SC from "components/createBetPage/Main/StyledComponents";

// import { FormLabel } from "../shared/FormWrapper";

// import { FormValuesI } from ".";

// const NftStorageApiKey: React.FC = () => {
//   const formik = useFormikContext<FormValuesI>();
//   const defaultValue = formik?.values.nftStorageApiKey;

//  const handleSetNftStorageApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//    const { value } = e.target;
//    formik.setFieldValue("nftStorageApiKey", value);
//  };

//   return (
//     <section>
//       <header className="mb-3 flex items-center gap-1">
//         <FormLabel htmlFor="nftStorage-api-key" isRequired className="!m-0">
//           NFT.Storage API Key
//         </FormLabel>
//       </header>
//       <SC.Input
//         id="nftStorage-api-key"
//         type="text"
//         required={false}
//         className="w-full text-sm"
//         title="Please add your NFT.Storage API Key."
//         placeholder="Insert NFT.Storage API Key"
//         onChange={(e) => handleSetNftStorageApiKeyChange(e)}
//         defaultValue={defaultValue}
//       />
//       <p className="my-3 mb-4 text-center text-xs text-deepGray">
//         Include here your Nft.Storage API Key. The API Key can be generated at 
//         <a className="underline font-semibold" target="_blank" rel="noreferrer" href="https://nft.storage/manage"> https://nft.storage/manage</a>
//       </p>
//     </section>
//   );
// };

// export default NftStorageApiKey;
