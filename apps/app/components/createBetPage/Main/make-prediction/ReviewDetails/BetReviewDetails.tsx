import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { shallowEqual } from 'react-redux';
import { toast } from 'react-toastify';
import { encodeVirtualMarketMetadata, MarketOperationsManager__factory, RoomEventInfo, VirtualMarketCreationParamsStruct } from '@grotinz/contracts/contracts';
import { encodeExtraData } from '@grotinz/contracts/graph';
import { validateRoomEventInfo } from '@grotinz/contracts/metadata';
import { Trans, useLingui } from '@lingui/react/macro';
import assert from 'assert';
import networkConfig from 'config/networkConfig';
import { useEthersSigner } from 'connectors/ethers';
import { BigNumber as BigInteger, ethers } from "ethers";
import {
  CreateMarketReadinessState,
  CreateMarketTxStage,
  useCreateMarketReadiness,
} from 'hooks/useCreateMarketReadiness';
import { useCreatorLockStatus } from 'hooks/useCreatorLockStatus';
import { useEligibilityPass } from 'hooks/useEligibilityPass';
import { useMarketFeeConfig } from 'hooks/useMarketFeeConfig';
import { usePaymentAssetBalance } from 'hooks/usePaymentAssetBalance';
import usePersistTxToast from 'hooks/usePersistTxToast';
import useReferrerAddress from 'hooks/useReferrerAddress';
import { useWagmiParams } from 'hooks/useWagmiParams';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useAppDispatch, useAppSelector } from 'redux/store';
import { CATEGORIES, CategoryIdEnum } from 'utils/categories';
import { CHAINS } from 'utils/chains';
import { BET_PAGE_QUERY_STRING, blockedCountriesFormatted, convertNumToBigInt, formatRoomEventValidationErrors, formatUrl, isCountryBlocked, showError, ZERO } from 'utils/helpers';
import { getResultSetDeadline, validateHostFeePercent } from 'utils/marketFees';
import { isNativePaymentToken, nativeMsgValue } from 'utils/nativeAsset';
import { formatNaviAmount } from 'utils/naviFormat';
import notify from 'utils/notify';
import toastWithHashLink from 'utils/toastWithHashLink';
import { LogType } from 'utils/types.type';
import { paymentSymbolText } from 'utils/walletNetwork';
import { erc20Abi } from 'viem';
import { useAccount, useConfig, useReadContract, useTransactionReceipt } from 'wagmi';
import { simulateContract } from 'wagmi/actions';
import { approveNaviForLock, getCreatorLockPreflight, getNaviBalanceAndAllowance } from 'web3Api/naviContract';
import { createNewVirtualMarket as createVirtualMarketTx } from 'web3Api/platformContract';
import { increaseTokenAllowance } from 'web3Api/tokenContract';

import { actions as betListActions } from 'components/betList/ducks';
import getBetListData from 'components/betList/ducks/thunk';
import { OptionI, removeFormData } from 'components/createBetPage/ducks';
import { StepComponentRef } from 'components/createBetPage/MakePrediction';
import { webAppReducerActions } from 'components/ducks';

import { uploadFiles } from '../../Other/submitFunctions';
import { categories } from '../SelectCategory';

import CreatorLockErrorMsg from './CreatorLockErrorMsg';
import CreatorLockSummary from './CreatorLockSummary';
import HostFeeSummary from './HostFeeSummary';
import MarketStatusModal from './MarketStatusModal';
import ResolutionDeadlineSummary from './ResolutionDeadlineSummary';

type ApprovalStage = 'navi' | 'payment' | null;

type BetReviewDetailsProps = {
  onLoading: (loading: boolean) => void;
  onReadinessChange?: (state: CreateMarketReadinessState) => void;
};

const SectionHeader = ({ title, className = '' }: { title: string; className?: string }) => (
  <h2 className={`text-sm font-semibold text-textSubtle uppercase tracking-wider ${className}`}>
    {title}
  </h2>
);

const DetailItem = ({ label, title, children, className = '' }: { label?: string; title?: string; children: React.ReactNode; className?: string }) => (
  <div className={className}>
    {label && <p className="text-sm text-textMuted mb-1">{label}</p>}
    {title && <p className="text-base font-semibold">{title}</p>}
    <div className={` ${title ? "text-sm text-textMuted" : "text-base text-textDefault"} break-words`}>{children}</div>
  </div>
);

const OpponentDisplay = ({ imageUrl, label }: { imageUrl: string; label: string }) => (
  <div className="flex flex-col items-center justify-center w-[120px] h-[120px] text-center">
    <div className="w-16 h-16 flex items-center justify-center overflow-hidden mb-2">
      <Image src={imageUrl} alt={label} width={64} height={64} className="object-cover w-full h-full" />
    </div>
    <p className="text-sm break-words">{label}</p>
  </div>
);

const getFlagEmoji = (countryCode: string) => {
  if (!countryCode || countryCode.length !== 2) return '';
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
};

const BetReviewDetails = forwardRef<StepComponentRef, BetReviewDetailsProps>((props, ref) => {

  const { onLoading, onReadinessChange } = props;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMarketCreationFailed, setIsMarketCreationFailed] = useState(false);
  const [vfIntId, setVfIntId] = useState<string>("/");
  const [approvalTxHash, setApprovalTxHash] = useState<string | null>(null);
  const [approvalStage, setApprovalStage] = useState<ApprovalStage>(null);
  const [isCreatorLockErrorOpen, setIsCreatorLockErrorOpen] = useState(false);
  const [reminderTResultSetMin, setReminderTResultSetMin] = useState<number | null>(null);
  const [reminderDescription, setReminderDescription] = useState<string>('');
  const [lockedNaviAmountLabel, setLockedNaviAmountLabel] = useState<string | null>(null);

  const router = useRouter();
  const dispatch = useAppDispatch();
  const signer = useEthersSigner();
  const wagmiConfig = useConfig();
  const { address, chainId } = useAccount();
  const { persistTxToast } = usePersistTxToast();
  const referrerAddress = useReferrerAddress();
  const wagmiParams = useWagmiParams();
  const { ensurePass, verifyGate } = useEligibilityPass();
  const mineToastId = useRef<any>(null);
  const {t} = useLingui();

  const createBetForm = useAppSelector((state) => state.createBetReducer.createBetForm);
  const createBetTimeZone = useAppSelector((state) => state.createBetReducer.selectedTimeZone);
  const { reduxSources, reduxNftStorageApiKey } = useAppSelector((state) => ({
    reduxSources: state.createBetReducer.createBetForm.resultSources,
    reduxNftStorageApiKey: state.nftStorageApiKey.nftStorageApiKey,
  }), shallowEqual);
  const isUserSanctioned = useAppSelector((state) => state.webAppReducer.sanctioned.isUserSanctioned);
  const creatorLockStatus = useCreatorLockStatus();
  const feeConfig = useMarketFeeConfig();

  const platformContractAddress = networkConfig.platformContractAddress as `0x${string}`;
  const paymentTokenAddress = createBetForm.paymentToken.address as `0x${string}`;
  const nativePayment = isNativePaymentToken(paymentTokenAddress);

  const paymentTokenBalance = usePaymentAssetBalance({
    address,
    token: paymentTokenAddress,
    chainId: networkConfig.networkId,
  });

  const paymentTokenUserAllowance = useReadContract({
    address: paymentTokenAddress,
    abi: erc20Abi,
    functionName: "allowance",
    chainId: networkConfig.networkId,
    args: [address!, platformContractAddress],
    query: { enabled: !!address && !nativePayment },
  });
  const bigIntStartingPotAmount = createBetForm.startingPot
  ? convertNumToBigInt(10, createBetForm.paymentToken.decimals, createBetForm.startingPot)
  : BigInteger.from(0);

  const needsPaymentApproval = !nativePayment &&
    paymentTokenUserAllowance.data !== undefined &&
    bigIntStartingPotAmount.gt(ZERO) &&
    bigIntStartingPotAmount.gt(paymentTokenUserAllowance.data);

  const readiness = useCreateMarketReadiness({
    rake: Number(createBetForm.rake),
    tResolve: createBetForm.betDates?.tResolve,
    needsPaymentApproval,
  });

  const sentTransactionHash = useAppSelector((state) => state.webAppReducer.sentTransactionHash);

  const { isLoading: isApprovalLoading, isSuccess: isApprovalSuccess } = useTransactionReceipt({
    chainId: networkConfig.networkId,
    hash: (approvalTxHash || sentTransactionHash) as `0x${string}` | undefined,
  });

  const approvalToastId = useRef<any>();
  const continueCreateFlowRef = useRef<() => Promise<void>>();

  const createMarketAfterApproval = useCallback(async () => {
    try {
      setIsModalOpen(true);
      const images = createBetForm.opponents.map((opponent) => opponent.image);
      const uploadedImagesLink = await uploadFiles(images, reduxNftStorageApiKey);
      const opponents = uploadedImagesLink?.map((image, i) => ({
        title: createBetForm.opponents[i]?.id || `Opponent ${i + 1}`,
        image,
      })) as RoomEventInfo['opponents'];
      
      if (!opponents || opponents.length === 0) {
        throw new Error("Failed to upload opponent images to IPFS.");
      }

      const metadata: RoomEventInfo = {
        title: createBetForm.title,
        description: createBetForm.description,
        category: createBetForm.categoryId,
        subcategory: createBetForm.subcategorySubId,
        opponents,
        outcomes: createBetForm.outcomes.map((o: OptionI) => ({ title: o.title })),
        resultSources: reduxSources.map((s) => ({
          title: s.title.trim(),
          url: formatUrl(s.url.trim()),
        })),
        isListed: createBetForm.isListed,
        discordChannelId: 'none',
        extraData: createBetForm.videoSrc ? encodeExtraData([[createBetForm.videoSrc]]) : "0x",
      };

      if (!validateRoomEventInfo(metadata)) {
        const validationMessage = formatRoomEventValidationErrors(validateRoomEventInfo.errors);
        notify(validateRoomEventInfo.errors, LogType.ERROR);
        setIsModalOpen(false);
        setIsMarketCreationFailed(true);
        toast.error(validationMessage);
        return;
      }

      const { tOpen, tClose, tResolve } = createBetForm.betDates!;
      const params: VirtualMarketCreationParamsStruct = {
        vmId: BigInteger.from(ethers.utils.randomBytes(8)).shl(5 * 8),
        betaOpen_e18: BigInteger.from(10).pow(12).mul(Number(createBetForm.multiplier) * 1_000000),
        totalFeeRate_e18: BigInteger.from(10).pow(14).mul(Number(createBetForm.rake) * 100),
        tOpen: tOpen - (tOpen % 60),
        tClose: tClose - (tClose % 60),
        tResolve: tResolve - (tResolve % 60),
        nOutcomes: createBetForm.outcomes.length,
        paymentToken: paymentTokenAddress,
        bonusAmount: bigIntStartingPotAmount,
        optionalMinCommitmentAmount: createBetForm.betLimit.min ? convertNumToBigInt(10, createBetForm.paymentToken.decimals, createBetForm.betLimit.min) : ZERO,
        optionalMaxCommitmentAmount: createBetForm.betLimit.max ? convertNumToBigInt(10, createBetForm.paymentToken.decimals, createBetForm.betLimit.max) : ZERO,
        metadata: encodeVirtualMarketMetadata(metadata),
      };

      const eligibility = await ensurePass();
      const createValue = nativeMsgValue(paymentTokenAddress, bigIntStartingPotAmount);

      await simulateContract(wagmiConfig, {
        address: platformContractAddress,
        abi: MarketOperationsManager__factory.abi,
        functionName: "createVirtualMarket",
        args: [params, referrerAddress, eligibility.pass, eligibility.signature],
        value: createValue,
      });

      assert(signer, "signer must be defined to create a virtual market");
      const hash = await createVirtualMarketTx(signer, params, referrerAddress, eligibility, wagmiParams, createValue);

      if (!hash) {
        throw new Error("Failed to submit market creation transaction. Please reconnect your wallet and try again.");
      }

      dispatch(webAppReducerActions.setSentTransactionHash(hash));
      mineToastId.current = persistTxToast(t`Bet creation waiting to be mined at`, hash);
      toast.dismiss(mineToastId.current);
      toastWithHashLink({ msg: t`Congratulations! Bet creation was successful`, hash });
      dispatch(webAppReducerActions.setSentTransactionHash(undefined));
      setVfIntId(params.vmId.toString());
      setReminderTResultSetMin(getResultSetDeadline(tResolve));
      setReminderDescription(createBetForm.description);
      if (creatorLockStatus.enabled && creatorLockStatus.requiresLock) {
        setLockedNaviAmountLabel(formatNaviAmount(creatorLockStatus.lockAmount));
      } else {
        setLockedNaviAmountLabel(null);
      }
      void creatorLockStatus.refetch();
      void dispatch(getBetListData({
        action: [
          betListActions.setSelectedCategoryId(Object.keys(CATEGORIES)),
          betListActions.setSelectedSubcategoryIds([]),
        ],
      }));

    } catch (error: any) {
      setIsMarketCreationFailed(true);
      setIsModalOpen(false);
      const { longMessage } = showError(error);
      const detail = longMessage?.toString() ?? "";
      if (detail && !detail.startsWith("[")) {
        toast.error(detail);
      } else {
        toast.error(t`Market Creation failed, please contact support if the issue persists.`);
      }
      notify(t`Creating bet failed with: ${detail}`, LogType.ERROR);
    } finally {
      setIsSubmitting(false);
      onLoading(false);
    }
  }, [
    bigIntStartingPotAmount,
    createBetForm,
    creatorLockStatus,
    dispatch,
    onLoading,
    paymentTokenAddress,
    persistTxToast,
    platformContractAddress,
    reduxNftStorageApiKey,
    reduxSources,
    referrerAddress,
    signer,
    t,
    ensurePass,
    wagmiConfig,
    wagmiParams,
  ]);

  const continueCreateFlow = useCallback(async () => {
    let requiresLock = creatorLockStatus.requiresLock;
    let lockAmount = creatorLockStatus.lockAmount;
    let naviBalance = creatorLockStatus.naviBalance;
    let naviAllowance = creatorLockStatus.naviAllowance;

    if (creatorLockStatus.enabled && address && signer) {
      try {
        const preflight = await getCreatorLockPreflight(address, signer);
        const balances = await getNaviBalanceAndAllowance(signer, address);
        requiresLock = preflight.requiresLock;
        lockAmount = BigInt(preflight.lockAmount.toString());
        naviBalance = BigInt(balances.balance.toString());
        naviAllowance = BigInt(balances.allowance.toString());
      } catch {
        // Fall back to hook values when preflight read fails.
      }
    }

    if (creatorLockStatus.enabled && requiresLock) {
      if (naviBalance < lockAmount) {
        setIsCreatorLockErrorOpen(true);
        setIsSubmitting(false);
        onLoading(false);
        return;
      }

      if (naviAllowance < lockAmount) {
        assert(signer, "signer must be defined to approve NAVI for creator lock");
        const approvalHash = await approveNaviForLock(
          signer,
          BigInteger.from(lockAmount.toString()),
          wagmiParams
        );

        if (approvalHash) {
          setApprovalStage('navi');
          setApprovalTxHash(approvalHash);
          dispatch(webAppReducerActions.setSentTransactionHash(approvalHash));
        } else {
          setIsSubmitting(false);
          onLoading(false);
          toast.error(t`Approval transaction was cancelled or failed.`);
        }
        return;
      }
    }

    if (nativePayment && bigIntStartingPotAmount.gt(ZERO)) {
      const balanceValue = paymentTokenBalance.data?.value;
      if (paymentTokenBalance.isLoading || paymentTokenBalance.isError || balanceValue === undefined) {
        throw new Error("Unable to read payment token balance.");
      }
      if (balanceValue < BigInt(bigIntStartingPotAmount.toString())) {
        throw new Error("You do not have enough tokens for the starting pot.");
      }
    }

    const allowanceNeeded = !nativePayment &&
      paymentTokenUserAllowance.data !== undefined &&
      bigIntStartingPotAmount.gt(ZERO) &&
      bigIntStartingPotAmount.gt(paymentTokenUserAllowance.data);

    if (allowanceNeeded) {
      assert(signer, "signer must be defined to increase allowance");
      const balanceValue = paymentTokenBalance.data?.value;
      if (paymentTokenBalance.isLoading || paymentTokenBalance.isError || balanceValue === undefined) {
        throw new Error("Unable to read payment token balance.");
      }
      if (balanceValue < BigInt(bigIntStartingPotAmount.toString())) {
        throw new Error("You do not have enough tokens for the starting pot.");
      }

      const approvalHash = await increaseTokenAllowance({
        signer,
        tokenAddress: paymentTokenAddress,
        spender: platformContractAddress,
        wagmiParams,
      });

      if (approvalHash) {
        setApprovalStage('payment');
        setApprovalTxHash(approvalHash);
        dispatch(webAppReducerActions.setSentTransactionHash(approvalHash));
      } else {
        setIsSubmitting(false);
        onLoading(false);
        toast.error(t`Approval transaction was cancelled or failed.`);
      }
      return;
    }

    await createMarketAfterApproval();
  }, [
    address,
    bigIntStartingPotAmount,
    createMarketAfterApproval,
    creatorLockStatus.enabled,
    creatorLockStatus.lockAmount,
    creatorLockStatus.naviAllowance,
    creatorLockStatus.naviBalance,
    creatorLockStatus.requiresLock,
    dispatch,
    nativePayment,
    onLoading,
    paymentTokenAddress,
    paymentTokenBalance.data?.value,
    paymentTokenBalance.isError,
    paymentTokenBalance.isLoading,
    paymentTokenUserAllowance.data,
    platformContractAddress,
    signer,
    t,
    wagmiParams,
  ]);

  continueCreateFlowRef.current = continueCreateFlow;

  useEffect(() => {
    if (!approvalTxHash) {
      if (approvalToastId.current && toast.isActive(approvalToastId.current)) {
        toast.dismiss(approvalToastId.current);
      }
      return;
    }

    if (!toast.isActive(approvalToastId.current)) {
      approvalToastId.current = toast.loading(t`Awaiting approval confirmation...`);
    }

    if (isApprovalLoading) {
      return;
    }

    if (isApprovalSuccess) {
      if (approvalToastId.current) {
        toast.dismiss(approvalToastId.current);
      }
      toast.success(t`Approval successful.`, {
        autoClose: 3000,
      });

      const stage = approvalStage;
      setApprovalTxHash(null);
      dispatch(webAppReducerActions.setSentTransactionHash(undefined));

      if (stage === 'navi') {
        setApprovalStage(null);
        void creatorLockStatus.refetch().then(() => {
          void continueCreateFlowRef.current?.();
        });
        return;
      }

      if (stage === 'payment') {
        setApprovalStage(null);
        void createMarketAfterApproval();
      }
    }
  }, [
    approvalStage,
    approvalTxHash,
    createMarketAfterApproval,
    creatorLockStatus.refetch,
    dispatch,
    isApprovalLoading,
    isApprovalSuccess,
    t,
  ]);

  useEffect(() => {
    if (!onReadinessChange) return;

    let txStage: CreateMarketTxStage = null;
    if (approvalStage === 'navi') {
      txStage = 'navi';
    } else if (approvalStage === 'payment') {
      txStage = 'payment';
    } else if (isSubmitting) {
      txStage = 'create';
    }

    onReadinessChange({
      canSubmit: readiness.canSubmit,
      blockReason: readiness.blockReason,
      txStage,
      txSteps: readiness.txSteps,
    });
    // Depend on readiness field values — the hook returns a new object each render.
  }, [
    approvalStage,
    isSubmitting,
    onReadinessChange,
    readiness.blockReason,
    readiness.canSubmit,
    readiness.txSteps,
  ]);
  
  const findCategoryData = (categoryId: string | null | undefined) => categories.find((cat) => cat.id === categoryId);
  const getSubcategoryTitle = () => {
    if (!createBetForm.categoryId || !createBetForm.subcategorySubId) return t`N/A`;
    const categoryData = CATEGORIES[createBetForm.categoryId as CategoryIdEnum];
    return categoryData?.subcategories.find((sub) => sub.subid === createBetForm.subcategorySubId)?.title || t`N/A`;
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp) return t`N/A`;
    return new Date(timestamp * 1000).toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true,
      timeZone: createBetTimeZone?.name,
    });
  };
  
  const categoryData = findCategoryData(createBetForm.categoryId);
  const subcategoryTitle = getSubcategoryTitle();
  const { betDates } = createBetForm;
  const resolutionPeriodMinutes = betDates ? (betDates.tResolve - betDates.tClose) / 60 : 0;
  const betStarts = betDates ? formatDate(betDates.tOpen) : t`N/A`;
  const betEnds = betDates ? formatDate(betDates.tClose) : t`N/A`;
  const timeZoneFlag = createBetTimeZone?.countryCode ? getFlagEmoji(createBetTimeZone.countryCode) : '';

  const handleSubmit = async () => {
    if (isSubmitting) return;
    onLoading(true);
    setIsSubmitting(true);
    setIsMarketCreationFailed(false);

    try {
      if (isUserSanctioned) {
        dispatch(webAppReducerActions.setIsSanctionedModalOpen(true));
        setIsSubmitting(false);
        onLoading(false);
        return;
      }
      if (await isCountryBlocked()) {
        throw new Error(`You cannot create bets from unsupported regions: ${blockedCountriesFormatted}`);
      }
      if (reduxSources.length === 0) {
        throw new Error("Please add at least one source.");
      }
      if (chainId !== networkConfig.networkId) {
        throw new Error(`Please connect to ${CHAINS[networkConfig.networkId].chainName}.`);
      }

      const currentTimestamp = Math.floor(Date.now() / 1000);
      if (createBetForm.betDates?.tOpen && createBetForm.betDates.tOpen < currentTimestamp) {
        toast.error(t`Bet start time must be in the future`);
        setIsSubmitting(false);
        onLoading(false);
        return;
      }

      const hostFeeCheck = validateHostFeePercent(
        Number(createBetForm.rake),
        feeConfig.maxHostFeePercent,
      );
      if (!hostFeeCheck.valid) {
        toast.error(hostFeeCheck.error ?? t`Invalid host fee`);
        setIsSubmitting(false);
        onLoading(false);
        return;
      }

      if (!readiness.canSubmit) {
        toast.error(readiness.blockReason ?? t`Cannot create market yet`);
        setIsSubmitting(false);
        onLoading(false);
        return;
      }

      await continueCreateFlow();

    } catch (error: any) {
      setIsMarketCreationFailed(true);
      const { longMessage } = showError(error);
      const detail = longMessage?.toString() ?? "";
      if (detail && !detail.startsWith("[")) {
        toast.error(detail);
      } else {
        toast.error(t`Market Creation failed, please contact support if the issue persists.`);
      }
      notify(t`Creating bet failed with: ${detail}`, LogType.ERROR);
      setIsSubmitting(false);
      onLoading(false);
    }
  };

  const handleNewMarketRouting = () => {
    dispatch(removeFormData(null));
    setIsModalOpen(false);
    if (vfIntId === "/") router.push(`/`);
    else router.push(`/m/${vfIntId}${ BET_PAGE_QUERY_STRING }`);
  };

  useImperativeHandle(ref, () => ({
    submit: handleSubmit,
  }));

  return (
    <div className="w-full max-w-2xl mx-auto mb-10">
      <header className="text-center mb-10">
        <h1 className="text-3xl font-semibold">
          <Trans>Review all bet details</Trans>
        </h1>
      </header>

      <div className="mb-6 space-y-4">
        <HostFeeSummary
          rake={Number(createBetForm.rake)}
          netCreatorFeePercent={readiness.netCreatorFeePercent}
          hostFeeValid={readiness.hostFeeValid}
          hostFeeError={readiness.hostFeeError}
        />
        <ResolutionDeadlineSummary
          tResolve={createBetForm.betDates?.tResolve}
          resultSetDeadline={readiness.resultSetDeadline}
          timeZone={createBetTimeZone}
        />
        {creatorLockStatus.enabled && (
          <CreatorLockSummary status={creatorLockStatus} txSteps={readiness.txSteps} />
        )}
      </div>

      <div className="space-y-10">
        <section className="space-y-4">
          <SectionHeader title={t`EVENT INFORMATION`} />
          <div className="grid grid-cols-1 md:grid-cols-[1fr_3fr] gap-x-8 gap-y-6">
            <DetailItem label={t`Category`}>
                {categoryData ? (
                    <span className="flex items-center gap-2">
                        {categoryData.name} {categoryData.icon}
                    </span>
                ) : t`N/A`}
            </DetailItem>
            <DetailItem label={t`Event title`}>{createBetForm.title || t`N/A`}</DetailItem>
            <DetailItem label={t`Subcategory`}>{subcategoryTitle}</DetailItem>
            <DetailItem label={t`Event description`}>
              {createBetForm.description || t`N/A`}
            </DetailItem>
          </div>
        </section>

        <section className="space-y-6 border-dashed border-t border-stateSoft/15 pt-8">
          <SectionHeader title={t`BET OPTIONS`} />
          
          <div className="flex flex-row justify-start items-center space-x-6">
            {createBetForm.opponents.map((opponent, index) => (
                <React.Fragment key={opponent.id || index}>
                    <OpponentDisplay imageUrl={opponent.image} label={t`Opponent - ${opponent.id}`} />
                    {index < createBetForm.opponents.length - 1 && (
                        <div className="w-px h-14 bg-stateSoft/15" />
                    )}
                </React.Fragment>
            ))}
          </div>

          <div>
            <p className="text-sm text-textMuted mb-2">
              <Trans>Options to bet on</Trans>
            </p>
            <div className="md:flex md:flex-row md:gap-3 grid-cols-1 gap-y-2">
              {createBetForm.outcomes.map((option, index) => (
                <p
                  key={index}
                  className={`text-base ${
                    index > 0 ? 'md:border-l md:border-stateSoft/10 md:pl-3' : ''
                  }`}
                >
                  <span className="text-textSubtle">{t`Option #${index + 1}`}</span>
                  {` - ${option.title}`}
                </p>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">
              <DetailItem label={t`Starting pot (optional)`}>{createBetForm.startingPot} {paymentSymbolText(createBetForm.paymentToken.symbol, paymentTokenAddress)}</DetailItem>
            <DetailItem label={t`Payment options`}>{paymentSymbolText(createBetForm.paymentToken?.name, paymentTokenAddress) || t`N/A`}</DetailItem>
            <DetailItem label={t`Bet Video (Optional)`}>{createBetForm.videoSrc || t`N/A`}</DetailItem>
          </div>
        </section>

        <section className="space-y-4 border-dashed border-t border-stateSoft/15 pt-8">
          <SectionHeader title={t`BET RULES`} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">
            <DetailItem label={t`Bet starts`}>{betStarts}</DetailItem>
            <DetailItem label={t`Timezone`}>
              <span className="flex items-center gap-2">
                {timeZoneFlag}
                {createBetTimeZone ? createBetTimeZone.name : t`N/A`}
              </span>
            </DetailItem>
            <DetailItem label={t`Result time`}>
              {resolutionPeriodMinutes > 0 ? t`${resolutionPeriodMinutes} mins after closing` : t`N/A`}
            </DetailItem>
            <DetailItem label={t`Bet ends`}>{betEnds}</DetailItem>
            <DetailItem label={t`Minimum bet`}>{createBetForm.betLimit.min} {paymentSymbolText(createBetForm.paymentToken.symbol, paymentTokenAddress)}</DetailItem>
            <DetailItem label={t`Maximum bet`}>{createBetForm.betLimit.max} {paymentSymbolText(createBetForm.paymentToken.symbol, paymentTokenAddress)}</DetailItem>
            <DetailItem label={t`Percentage you earn as the host`}>{createBetForm.rake}%</DetailItem>
            <DetailItem label={t`Early Bird Boost`}>{createBetForm.multiplier}x</DetailItem>
          </div>
        </section>

        <section className="space-y-4 border-dashed border-t border-stateSoft/15 pt-8">
          <SectionHeader title={t`SOURCES & VISIBILITY`} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {createBetForm.resultSources.map((source, index) => (
                <DetailItem key={index} label={t`Source #${index + 1}`} title={source.title}>{source.url}</DetailItem>
            ))}
            <div className="md:col-span-2">
              <p className="text-base font-medium">{createBetForm.isListed ? <Trans>Public</Trans> : <Trans>Private</Trans>}</p>
              <p className="text-sm text-textMuted">
                {createBetForm.isListed
                  ? <Trans>Anyone on the lobby can view and join this bet</Trans> 
                  : <Trans>Only people you invite can see and participate in this bet</Trans>
                }
              </p>
            </div>
          </div>
        </section>
      </div>
      {isModalOpen && !isMarketCreationFailed ? (
        <MarketStatusModal
          isOpen={isModalOpen}
          isLoading={isSubmitting}
          onViewMarket={() => handleNewMarketRouting()}
          tResultSetMin={reminderTResultSetMin}
          reminderDescription={reminderDescription}
          reminderIntId={vfIntId}
          lockedNaviAmountLabel={lockedNaviAmountLabel}
        />
      ): <></>}
      <CreatorLockErrorMsg
        isOpen={isCreatorLockErrorOpen}
        onClose={() => setIsCreatorLockErrorOpen(false)}
        requiredAmount={creatorLockStatus.lockAmount}
        balance={creatorLockStatus.naviBalance}
      />
      {verifyGate}
    </div>
  );
});

BetReviewDetails.displayName = 'BetReviewDetails';

export default BetReviewDetails;
