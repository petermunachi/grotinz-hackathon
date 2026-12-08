// import { useEffect, useRef, useState } from "react";
// import { shallowEqual } from "react-redux";
// import { toast } from "react-toastify";
// import { useLingui } from "@lingui/react/macro";
// import assert from "assert";
// import networkConfig from "config/networkConfig";
// import { BigNumber as BigInteger, ethers } from "ethers";
// import { useFormik } from "formik";
// import usePersistTxToast from "hooks/usePersistTxToast";
// import {
//   encodeVirtualMarketMetadata,
//   MarketOperationsManager__factory,
//   RoomEventInfo,
//   VirtualMarketCreationParamsStruct,
// } from "lib/contracts";
// import { VirtualMarketMetadataOpponentStruct } from "lib/generated/typechain-types/artifacts/contracts/helper/GraphHelper";
// import { encodeExtraData } from "lib/graph";
// import { validateRoomEventInfo } from "lib/metadata";
// import { useRouter } from "next/router";
// import { useAppDispatch, useAppSelector } from "redux/store";
// import { CHAINS } from "utils/chains";
// import { blockedCountriesFormatted, convertNumToBigInt, isCountryBlocked, showError, validateURL, ZERO } from "utils/helpers";
// import notify from "utils/notify";
// import toastWithHashLink from "utils/toastWithHashLink";
// import { LogType } from "utils/types.type";
// import {
//   erc20ABI,
//   useAccount,
//   useBalance,
//   useContractRead,
//   useContractWrite,
//   useNetwork,
//   usePrepareContractWrite,
//   useSigner,
// } from "wagmi";
// import { increaseTokenAllowance } from "web3Api/tokenContract";

// import { OptionI, removeFormData, setFormData, SourcesI } from "components/createBetPage/ducks";
// import { setNftStorageApiKey } from "components/createBetPage/ducks/nftStorageApiKey";
// import { webAppReducerActions } from "components/ducks";
// import RetryCounter from "components/shared/RetryCounter";
// import TermsAndConditions from "components/shared/TermsAndConditions";

// import FormNextButton from "../shared/FormNextButton";
// import FormWrapper from "../shared/FormWrapper";

// // import NftStorageApiKey from "./NftStorageApiKey";
// import SelectVisibility from "./SelectVisibility";
// import Sources from "./Sources";
// import { uploadFiles } from "./submitFunctions";

export enum VisibilityEnum {
  PUBLIC = "Public (Open to all, shown in lobby)",
  PRIVATE = "Private (Invite only, not shown in lobby)",
}

// // Shape of form values
// export interface FormValuesI {
//   visibility: VisibilityEnum;
//   isTermsCheckboxClicked: boolean;
//   nftStorageApiKey: string;
//   sources: SourcesI[];
// }


// const Other = () => {
//   const router = useRouter();
//   const { address } = useAccount();
//   const { chain } = useNetwork();
//   const { data: signer } = useSigner();
//   const { persistTxToast } = usePersistTxToast();
//   const {t} = useLingui();

//   const { reduxSources, reduxVisibility } = useAppSelector((state) => {
//     const { resultSources, isListed } = state.createBetReducer.createBetForm;
//     return { reduxSources: resultSources, reduxVisibility: isListed ? VisibilityEnum.PUBLIC : VisibilityEnum.PRIVATE };
//   }, shallowEqual);
//   const reduxNftStorageApiKey = useAppSelector((state) => state.nftStorageApiKey.nftStorageApiKey);
//   const createBetForm = useAppSelector((state) => state.createBetReducer.createBetForm);
//   const dispatch = useAppDispatch();
//   const [vfCreationParams, setVfCreationParams] = useState<VirtualMarketCreationParamsStruct | null>(null);

//   const platformContractAddress = networkConfig.platformContractAddress as unknown as `0x${string}`;

//   const TitleEnum = {
//     APPROVE : t`Approve`,
//     PREPARE_MY_ROOM : t`PREPARE MY ROOM`,
//     MINT_ON_CHIAN : t`MINT ON-CHAIN`,
//   };


//   const paymentTokenBalance = useBalance({
//     address,
//     token: createBetForm.paymentToken.address as unknown as `0x${string}`,
//     chainId: networkConfig.networkId,
//   });

//   const paymentTokenUserAllowance = useContractRead({
//     address: createBetForm.paymentToken.address as unknown as `0x${string}`,
//     abi: erc20ABI,
//     functionName: "allowance",
//     chainId: networkConfig.networkId,
//     args: [address as unknown as `0x${string}`, platformContractAddress],
//   });

//   const { config } = usePrepareContractWrite({
//     address: networkConfig.platformContractAddress as unknown as `0x${string}`,
//     abi: MarketOperationsManager__factory.abi,
//     functionName: "createVirtualMarket",
//     args: [!vfCreationParams ? "" : vfCreationParams],
//   });

//   const { writeAsync: createVirtualMarket, status } = useContractWrite({
//     ...config,
//     async onSuccess(data) {
//       dispatch(webAppReducerActions.setSentTransactionHash(data.hash));

//       mineToastId.current = persistTxToast("Bet creation waiting to be mined at", data.hash);
//       await data.wait();
//       toast.dismiss(mineToastId.current);
//       toastWithHashLink({
//         msg: "Congratulations! Bet creation was successful",
//         hash: data.hash,
//       });
//       dispatch(webAppReducerActions.setSentTransactionHash(undefined));
//       formik.setSubmitting(true);
//       setVfCreationParams(null);
//       const vmId = vfCreationParams ? vfCreationParams.vmId.toString() : "";
//       router.push(`/success/#!/${vmId}`);
//       dispatch(removeFormData(null));
//     },
//     async onError(error, variables, context) {
//       notify({ error, variables, context });
//     },
//   });

//   const mineToastId = useRef<any>(null);

//   const bigIntStartingPotAmount = createBetForm.startingPot
//     ? convertNumToBigInt(10, createBetForm.paymentToken.decimals, createBetForm.startingPot)
//     : BigInteger.from(0);

//   const formik = useFormik({
//     initialValues: {
//       visibility: reduxVisibility,
//       isTermsCheckboxClicked: false,
//       nftStorageApiKey: reduxNftStorageApiKey,
//       sources: reduxSources,
//     },
//     onSubmit: async (values: FormValuesI, { setSubmitting }: any) => {
//       try {
//         setVfCreationParams(null);

//         const isBlocked = await isCountryBlocked();
//         if (isBlocked)
//           return toast.error(t`You cannot create bets from one of the following regions that aren&apos;t
//               supported: ${blockedCountriesFormatted}`);

//         if (values?.sources.length == 0) return toast.error(t`Please add at least one source`);

//         if (chain?.id !== networkConfig.networkId) {
//           return toast.error(t`Please connect to ${CHAINS[networkConfig.networkId].chainName}`);
//         }

//         if (!values?.isTermsCheckboxClicked)
//           return toast.error(t`Please accept our Terms and condition to create the bet`);

//         for (let i = 0; i < values?.sources.length; i++) {
//           const { url, title } = values?.sources[i];

//           if (title.trim() === "") return toast.error(t`Please add a title for Source #${i + 1}`);
//           if (title.trim().length > 32) return toast.error(t`Title must be less than 32 characterst`);
//           if (url.trim() === "") return toast.error(t`Please add a url for Source #${i + 1}`);

//           if (values?.sources[i].url.toLowerCase() && !validateURL(values?.sources[i].url.toLowerCase())) {
//             return toast.error(t`The url for Source #${i + 1} must be a valid URL`);
//           }
//         }

//         const urls = values?.sources.map((source) => source.url);
//         const titles = values?.sources.map((source) => source.title);

//         const isNotUniqueTitle = titles.some((title, i) => titles.indexOf(title) !== i);

//         const isNotUniqueUrl = urls.some((url, i) => urls.indexOf(url) !== i);

//         if (isNotUniqueUrl) return toast.error(t`Source URL must be unique`);
//         if (isNotUniqueTitle) return toast.error(t`Source title must be unique`);
//         if (!signer || !address) return toast.error(t`Please connect your wallet to make this transaction`);

//         const listed = values?.visibility === VisibilityEnum.PUBLIC ? true : false;

//         const resultSources = values?.sources.map((source) => ({ title: source.title, url: source.url }));
//         dispatch(setFormData({ resultSources, isListed: listed }));
//         dispatch(setNftStorageApiKey(values?.nftStorageApiKey));

//         const images = createBetForm?.opponents.map((opponent) => opponent.image);


//         const uploadedImagesLink = await uploadFiles(images, values?.nftStorageApiKey);

//         const opponents = uploadedImagesLink?.map((image) => ({ title: "", image })) as
//           | VirtualMarketMetadataOpponentStruct[]
//           | undefined;

//         if (!opponents || opponents.length === 0) {
//           toast.error(t`Problem creating uploading images to IPFS`);
//           setSubmitting(false);
//           return;
//         }

//         const chosenSource = values?.sources.map((source) => ({
//           title: source.title.trim(),
//           url: source.url.trim(),
//         }));

//         const allOutcomes = createBetForm.outcomes.map((outcome: OptionI) => ({ title: outcome.title }));

//         const metadata: RoomEventInfo = {
//           title: createBetForm.title,
//           description: createBetForm.description,
//           category: createBetForm.categoryId,
//           subcategory: createBetForm.subcategorySubId,
//           opponents,
//           outcomes: allOutcomes,
//           resultSources: chosenSource,
//           isListed: listed,
//           discordChannelId: 'none',
//           extraData: createBetForm.videoSrc ? encodeExtraData([[createBetForm.videoSrc]]) : "0x",
//         };

//         if (!validateRoomEventInfo(metadata)) {
//           notify(validateRoomEventInfo.errors, LogType.ERROR);
//           toast.error(JSON.stringify(validateRoomEventInfo.errors));
//           setSubmitting(false);
//           return;
//         }

//         const vmId = BigInteger.from(ethers.utils.randomBytes(8)).shl(5 * 8);

//         const betaOpen_e18 = BigInteger.from(10)
//           .pow(12)
//           .mul(Number(createBetForm.multiplier) * 1_000000);
//         const totalFeeRate_e18 = BigInteger.from(10)
//           .pow(14)
//           .mul(Number(createBetForm.rake) * 100);

//         let tOpen = Number(createBetForm.betDates?.tOpen);
//         let tClose = Number(createBetForm.betDates?.tClose);
//         let tResolve = Number(createBetForm.betDates?.tResolve);
//         tOpen = tOpen - (tOpen % 60);
//         tClose = tClose - (tClose % 60);
//         tResolve = tResolve - (tResolve % 60);
//         const nOutcomes = createBetForm.outcomes.length;

//         const optionalMinCommitmentAmount = createBetForm.betLimit.min
//           ? convertNumToBigInt(10, createBetForm.paymentToken.decimals, createBetForm.betLimit.min)
//           : BigInteger.from(0);

//         const optionalMaxCommitmentAmount = createBetForm.betLimit.max
//           ? convertNumToBigInt(10, createBetForm.paymentToken.decimals, createBetForm.betLimit.max)
//           : BigInteger.from(0);

//         const params: VirtualMarketCreationParamsStruct = {
//           vmId,
//           betaOpen_e18,
//           totalFeeRate_e18,
//           tOpen,
//           tClose,
//           tResolve,
//           nOutcomes,
//           paymentToken: createBetForm.paymentToken.address,
//           bonusAmount: bigIntStartingPotAmount,
//           optionalMinCommitmentAmount,
//           optionalMaxCommitmentAmount,
//           metadata: encodeVirtualMarketMetadata(metadata),
//         };

//         setVfCreationParams(params);
//       } catch (error: any) {
//         const { shortMessage, longMessage } = showError(error);
//         toast.error(shortMessage);
//         alert({ error });

//         notify(`Creating bet failed with: ${longMessage?.toString()}`, LogType.ERROR);
//         setSubmitting(false);
//       }
//     },
//   });

//   const handleSetTermsCheckbox = (isCheckboxTrue: boolean) => {
//     formik.setFieldValue("isTermsCheckboxClicked", isCheckboxTrue);
//   };
//   const isUserSanctioned = useAppSelector((state) => state.webAppReducer.sanctioned.isUserSanctioned);

//   const increaseAllowance = async () => {
//     try {
//       assert(signer, "signer === null");

//       if (!formik.values?.isTermsCheckboxClicked)
//         return toast.error(t`Please accept our Terms and condition to create the bet`);

//       if (paymentTokenBalance.data?.value.lt(bigIntStartingPotAmount)) {
//         toast.error(t`You do not have enough token to set your starting pot`);
//         return;
//       }

//       if (isUserSanctioned) {
//         return dispatch(webAppReducerActions.setIsSanctionedModalOpen(true));
//       }

//       formik.setSubmitting(true);

//       const hash = await increaseTokenAllowance({
//         signer: signer,
//         tokenAddress: createBetForm.paymentToken.address,
//         spender: platformContractAddress,
//       });

//       if (hash) {
//         dispatch(webAppReducerActions.setSentTransactionHash(hash));
//         persistTxToast("Approval waiting to be mined at", hash);
//       }

//       formik.setSubmitting(false);
//     } catch (error) {
//       const { shortMessage } = showError(error);
//       toast.error(shortMessage);
//       formik.setSubmitting(false);
//     }
//   };

//   const handleCreateVirtualMarket = async () => {
//     try {
//       if (isUserSanctioned) {
//         return dispatch(webAppReducerActions.setIsSanctionedModalOpen(true));
//       }
//       await createVirtualMarket?.();
//     } catch (error) {
//       notify(error);
//       const { shortMessage } = showError(error);
//       toast.error(shortMessage);
//       formik.setSubmitting(false);
//       dispatch(webAppReducerActions.setSentTransactionHash(undefined));
//     }
//   };


//   useEffect(() => {
//     if (status === "loading") {
//       formik.setSubmitting(true);
//     } else if (status === "error") {
//       formik.setSubmitting(false);
//     }
//   }, [status]);

//   let contractButton = <></>;
//   if (
//     paymentTokenUserAllowance.data &&
//     bigIntStartingPotAmount.gte(paymentTokenUserAllowance.data) &&
//     bigIntStartingPotAmount.gt(ZERO) &&
//     signer
//   ) {
//     contractButton = (
//       <FormNextButton type="button" className="flex items-center gap-2" onClick={increaseAllowance}>
//         {formik.isSubmitting ? (
//           <RetryCounter cancelSubmitting={() => formik.setSubmitting(false)} />
//         ) : (
//           TitleEnum.APPROVE
//         )}
//       </FormNextButton>
//     );
//   } else if (vfCreationParams && typeof createVirtualMarket === "function") {
//     contractButton = (
//       <FormNextButton type="button" className="flex items-center gap-2 !bg-green !text-deepGray !font-bold" onClick={handleCreateVirtualMarket}>
//         {formik.isSubmitting ? (
//           <RetryCounter cancelSubmitting={() => formik.setSubmitting(false)} />
//         ) : (
//           TitleEnum.MINT_ON_CHIAN
//         )}
//       </FormNextButton>
//     );
//   } else {
//     contractButton = (
//       <FormNextButton className="flex items-center gap-2" isDisabled={formik.isSubmitting}>
//         {formik.isSubmitting ? (
//           <RetryCounter cancelSubmitting={() => formik.setSubmitting(false)} />
//         ) : (
//           TitleEnum.PREPARE_MY_ROOM
//         )}
//       </FormNextButton>
//     );
//   }

//   return (
//     <FormWrapper formik={formik} onSubmit={!formik.isSubmitting ? formik.handleSubmit : () => ""}>
//       {formik.values?.sources?.length > 0 && <Sources />}
//       <SelectVisibility />
//       {/* <NftStorageApiKey /> */}
//       <TermsAndConditions
//         setIsCheckboxClicked={handleSetTermsCheckbox}
//         isCheckboxClicked={formik.values?.isTermsCheckboxClicked}
//       />
//       {contractButton}
//     </FormWrapper>
//   );
// };

// export default Other;
