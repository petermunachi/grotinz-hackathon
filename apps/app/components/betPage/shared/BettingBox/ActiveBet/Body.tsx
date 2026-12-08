import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiExternalLink } from "react-icons/fi";
import { shallowEqual } from "react-redux";
import { toast } from "react-toastify";
import { Trans, useLingui } from "@lingui/react/macro";
import assert from "assert";
import { BigNumber as BigDecimal } from "bignumber.js";
import networkConfig from "config/networkConfig";
import { useEthersSigner } from "connectors/ethers";
import { ethers, Signer } from "ethers";
import { useEligibilityPass } from "hooks/useEligibilityPass";
import { usePaymentAssetBalance } from "hooks/usePaymentAssetBalance";
import usePersistTxToast from "hooks/usePersistTxToast";
import { useAppDispatch, useAppSelector } from "redux/store";
import { CHAINS } from "utils/chains";
import {
  calculateBeta,
  convertNumToBigInt,
  isCorrectNetwork,
  isCountryBlocked,
  showError,
  UNSPECIFIED_ZERO,
  ZERO,
} from "utils/helpers";
import { isNativePaymentToken, nativeMsgValue } from "utils/nativeAsset";
import notify from "utils/notify";
import { LogType, StatusMessage } from "utils/types.type";
import { paymentSymbolText, paymentTokenLabel } from "utils/walletNetwork";
import { erc20Abi } from 'viem';
import { useAccount, useTransactionReceipt } from "wagmi";
import { useReadContract } from "wagmi";
import { commitToVirtualMarket } from "web3Api/platformContract";
import { increaseTokenAllowance } from "web3Api/tokenContract";

import { setChosenBet, setIsShowPaymentTokenInsufficient } from "components/betPage/ducks";
import BetOptions from "components/betPage/shared/BettingBox/shared/BetOptions";
import { webAppReducerActions } from "components/ducks";
import MessageBox from "components/shared/messageBox";
import Steps from "components/shared/Steps";
import TermsAndConditions from "components/shared/TermsAndConditions";

import ConfirmButton from "../shared/ConfirmButton";
import * as SC from "../shared/StyledComponents";

import BetMinMax from "./BetMinMax";
import InputBet from "./InputBet";

type StepsT = 0 | 1 | 2 | 3 | 4;

const ActiveBetBody = () => {

  const [potentialWinning, setPotentialWinning] = useState<string | null>(null);
  const { persistTxToast } = usePersistTxToast();
  const { ensurePass, verifyGate } = useEligibilityPass();
  
  const signer = useEthersSigner();
  const { address, isConnected, chainId } = useAccount();
  const {t} = useLingui();

  const sentTransactionHash = useAppSelector((state) => state.webAppReducer.sentTransactionHash);

  const { isError, isSuccess } = useTransactionReceipt({
    chainId: networkConfig.networkId,
    hash: sentTransactionHash as unknown as `0x${ string }` | undefined,
  });

  const platformContractAddress = networkConfig.platformContractAddress as unknown as `0x${ string }`;

  const { paymentToken, optionalMaxCommitmentAmount, optionalMinCommitmentAmount, chosenBet, betData, vf } =
    useAppSelector((state) => {
      const { virtualMarket: vf, chosenBet, betData } = state.betPageReducer;
      return {
        paymentToken: vf?.paymentToken,
        optionalMaxCommitmentAmount: vf?.optionalMaxCommitmentAmount,
        optionalMinCommitmentAmount: vf?.optionalMinCommitmentAmount,
        chosenBet,
        betData,
        vf,
      };
    }, shallowEqual);
  const dispatch = useAppDispatch();

  const [inputValue, setInputValue] = useState<string>("0");
  const [title, setTitle] = useState<string>("");
  const [isCheckboxClicked, setIsCheckboxClicked] = useState<boolean>(false);
  const [step, setStep] = useState<StepsT>(0);

  const [statusMessage, setStatusMessage] = useState<StatusMessage>({
    show: false,
    type: "",
    message: "",
  });
  const mineToastId = useRef<any>(null);

  const isRightNetwork = isCorrectNetwork(chainId);

  const nativePayment = isNativePaymentToken(paymentToken?.address);

  const paymentTokenBalance = usePaymentAssetBalance({
    address,
    token: paymentToken?.address as unknown as `0x${ string }`,
    chainId: networkConfig.networkId,
  });

  const paymentTokenUserAllowance = useReadContract({
    address: paymentToken?.address as unknown as `0x${ string }`,
    abi: erc20Abi,
    functionName: "allowance",
    chainId: networkConfig.networkId,
    args: [address as unknown as `0x${ string }`, platformContractAddress],
    query: { enabled: !!address && !!paymentToken?.address && !nativePayment },
  });

  useEffect(() => {
    if (isError || isSuccess) {
      if (mineToastId && mineToastId.current) toast.dismiss(mineToastId.current);

      setInputValue("");
      dispatch(setChosenBet(betData[0]));
    }
  }, [isError, isSuccess]);

  useEffect(() => {
    const calculatePotentialWinnings = () => {
      if (chosenBet && vf && inputValue) {
        const value = Number(inputValue);
        const inputValueWeightedBalance = value * calculateBeta(Number(vf?.tOpen), Number(vf?.tClose), vf?.betaOpen);
        const totalSupplyPlusInputValue = Number(vf.totalSupply) + value;
        const totalWeightedBalancePlusInputValueWeightedBalance = Number(chosenBet.totalWeightedSupply) + inputValueWeightedBalance;
        const potentialWinning = (totalSupplyPlusInputValue / totalWeightedBalancePlusInputValueWeightedBalance) * inputValueWeightedBalance;

        setPotentialWinning((potentialWinning + value).toFixed(2));
      }
      else setPotentialWinning(null);
    };
    calculatePotentialWinnings();
  }, [chosenBet, inputValue]);

  useLayoutEffect(() => {
    (async () => {
      try {
        if (!isConnected) setStep(1);
        if (isConnected && !isRightNetwork) setStep(2);
        if (nativePayment && isConnected && isRightNetwork) {
          setTitle(`Make a bet`);
          setStep(3);
          return;
        }
        if (isConnected && inputValue && signer && isRightNetwork) {
          if (paymentToken && paymentTokenUserAllowance.data) {
            const amount = convertNumToBigInt(10, paymentToken.decimals, inputValue);

            if (paymentTokenUserAllowance.data - BigInt(amount.toString())) {
              setTitle(`Allow to use your ${paymentTokenLabel(paymentToken.symbol, paymentToken.address)}`);
              setStep(2);
              return;
            } else {
              setTitle(`Make a bet`);
              setStep(3);
              return;
            }
          }
        }
        if (isConnected && isRightNetwork) {
          setTitle(`Make a bet`);
          setStep(3);
        }
      } catch (error) {
        notify(error, LogType.ERROR);
      }
    })();
  }, [isConnected, address, inputValue, nativePayment, isRightNetwork, paymentToken, signer, paymentTokenUserAllowance.data?.toString()]);

  const makeBetSuccessMsg = (hash: string) => {
    return setStatusMessage({
      show: true,
      type: "success",
      message: (
        <a
          target="_blank"
          rel="noreferrer"
          href={`${ CHAINS[networkConfig.networkId].blockExplorerUrls }/tx/${ hash }`}
          className="ml-2 flex items-center gap-2 text-deepGray underline"
        >
          <Trans>View Transaction</Trans>
          <FiExternalLink color="white" size={15} />
        </a>
      ),
    });
  };
  const isUserSanctioned = useAppSelector((state) => state.webAppReducer.sanctioned.isUserSanctioned);

  const handleMakeBet = async (accountSigner: Signer): Promise<any> => {
    try {
      if (Number(inputValue) <= 0) return toast.error(t`Commitment amount must be greater than zero`);
      if (!chosenBet) return toast.error(t`Please select a betting option`);
      if (inputValue === "") return toast.error(t`Please enter your betting amount`);
      if (!isCheckboxClicked) return toast.error(t`Please accept our Terms and condition to make a bet`);
      const isBlocked = await isCountryBlocked();
      if (isBlocked)
        return toast.error(
            <Trans>
              You appear to be located in a restricted jurisdiction, therefore you cannot bet here.
              Please refer to our{" "}
              <a
                href="#"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Terms and Conditions
              </a>
              {" "}for more information.
            </Trans>
          );

      if (isUserSanctioned) {
        return dispatch(webAppReducerActions.setIsSanctionedModalOpen(true));
      }

      if (isUserSanctioned) {
        return dispatch(webAppReducerActions.setIsSanctionedModalOpen(true));
      }

      const bigDecimalAmount = new BigDecimal(inputValue);

      assert(optionalMinCommitmentAmount !== undefined);
      assert(optionalMaxCommitmentAmount !== undefined);
      assert(paymentToken !== undefined);
      assert(paymentToken.symbol !== undefined);

      if (bigDecimalAmount.eq(0)) return toast.error(t`Bet amount cannot be 0 ${paymentTokenLabel(paymentToken.symbol, paymentToken.address)}`);

      if (optionalMinCommitmentAmount !== null) {
        const bigDecimalMinCommitmentAmount = new BigDecimal(optionalMinCommitmentAmount);
        if (bigDecimalAmount.lt(bigDecimalMinCommitmentAmount)) {
          toast.error(t`Bet amount must be at least ${bigDecimalMinCommitmentAmount} ${paymentTokenLabel(paymentToken.symbol, paymentToken.address)}`);
          return;
        }
      }

      if (optionalMaxCommitmentAmount !== null) {
        const bigDecimalMaxCommitmentAmount = new BigDecimal(optionalMaxCommitmentAmount);
        if (bigDecimalAmount.gt(bigDecimalMaxCommitmentAmount)) {
          return toast.error(t`Bet amount cannot exceed ${bigDecimalMaxCommitmentAmount} ${paymentTokenLabel(paymentToken.symbol, paymentToken.address)}`);
        }
      }

      const amount = convertNumToBigInt(10, chosenBet.virtualMarket.paymentToken.decimals, inputValue);

      if (amount.lte(ZERO)) return toast.error("Please add an amount");

      if (paymentTokenBalance.isError) {
        return toast.error(t`Unable to read ${paymentTokenLabel(paymentToken.symbol, paymentToken.address)} balance`);
      }

      if (paymentTokenBalance.data && amount.gt(paymentTokenBalance.data.value)) {
        dispatch(setIsShowPaymentTokenInsufficient(true));
        return toast.error(t`Insufficient ${paymentTokenLabel(chosenBet.virtualMarket.paymentToken.symbol, chosenBet.virtualMarket.paymentToken.address)} balance`);
      }

      const chosenBetIndex = Number(chosenBet.index) - 1;
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(true));

      const eligibility = await ensurePass();

      const hash = await commitToVirtualMarket(
        accountSigner,
        amount,
        chosenBet.virtualMarket.id,
        chosenBetIndex,
        UNSPECIFIED_ZERO,
        ethers.constants.AddressZero,
        eligibility,
        undefined,
        nativeMsgValue(chosenBet.virtualMarket.paymentToken.address, amount),
      );

      if (hash) {
        dispatch(webAppReducerActions.setSentTransactionHash(hash));

        mineToastId.current = persistTxToast("Commitment transaction waiting to be mined at", hash);
        setStep(4);
        makeBetSuccessMsg(hash);
        setStep(3);
      }
      return hash;
    } catch (error: any) {
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
      const { shortMessage, longMessage } = showError(error);
      setStatusMessage({ show: true, type: "error", message: shortMessage });
      notify(`Making commitment failed with: ${ longMessage.toString() }`, LogType.ERROR);
    }
  };

  const increaseAllowance = async () => {
    try {
      assert(signer, "signer === null");
      if (!isCheckboxClicked) return toast.error(t`Please accept our Terms and condition to make a bet`);
      if (!chosenBet) return toast.error(t`Please select a betting option`);

      if (isUserSanctioned) {
        return dispatch(webAppReducerActions.setIsSanctionedModalOpen(true));
      }

      const amount = convertNumToBigInt(10, chosenBet.virtualMarket.paymentToken.decimals, inputValue);

      const balanceValue = paymentTokenBalance.data?.value;
      if (paymentTokenBalance.isLoading || paymentTokenBalance.isError || balanceValue === undefined) {
        return toast.error(t`Unable to read ${paymentTokenLabel(chosenBet.virtualMarket.paymentToken.symbol, chosenBet.virtualMarket.paymentToken.address)} balance`);
      }

      if (balanceValue < BigInt(amount.toString())) {
        return toast.error(t`Insufficient ${paymentTokenLabel(chosenBet.virtualMarket.paymentToken.symbol, chosenBet.virtualMarket.paymentToken.address)} balance`);
      }

      dispatch(webAppReducerActions.setIsConfirmButtonLoading(true));

      const hash = await increaseTokenAllowance({
        signer: signer,
        tokenAddress: chosenBet.virtualMarket.paymentToken.address,
        spender: platformContractAddress,
      });

      if (hash) {
        persistTxToast("Approval waiting to be mined at", hash);
        makeBetSuccessMsg(hash);
        dispatch(webAppReducerActions.setSentTransactionHash(hash));
      }
    } catch (error) {
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
      const { shortMessage } = showError(error);
      toast.error(shortMessage);
    }
  };

  // vf.optionalMinCommitmentAmount can be string | null | undefined
  // optionalMinCommitmentAmount field was not included on GraphQL query => undefined
  // optionalMinCommitmentAmount field WAS included on query && VF-creator DID NOT set minimum => null
  // optionalMinCommitmentAmount field WAS included on query && VF-creator DID set minimum => string
  assert(optionalMinCommitmentAmount !== undefined);
  assert(optionalMaxCommitmentAmount !== undefined);

  return (
    <SC.Container>
      <div className="mb-8 flex w-full flex-col items-start justify-between gap-3 md:flex-row md:items-center">
        <p className="w-20 text-xl text-deepGray">
          <Trans>Bet on</Trans>
        </p>
        <BetOptions data={betData} className="!mb-0" />
      </div>
      <InputBet setInputValue={setInputValue} inputValue={inputValue} />
      {potentialWinning && Number(inputValue) > 0 ? (
        <div className="flex justify-end pb-3 text-sm text-deepGray">
          <Trans>Potential Winnings</Trans> <span className="pl-4 text-green">{paymentSymbolText(chosenBet?.virtualMarket.paymentToken.symbol, chosenBet?.virtualMarket.paymentToken.address)}</span>
          <span className="pl-1 text-green">{potentialWinning}</span>
        </div>
      ) : (
        ""
      )}
      <BetMinMax />
      <TermsAndConditions
        setIsCheckboxClicked={setIsCheckboxClicked}
        isCheckboxClicked={isCheckboxClicked}
        className="mt-6"
      />
      {step === 2 && signer ? (
        <ConfirmButton className="mb-10 md:mb-6" onClicking={increaseAllowance}>
          {title}
        </ConfirmButton>
      ) : (
        <ConfirmButton className="mb-10 md:mb-6" onClicking={handleMakeBet}>
          {title}
        </ConfirmButton>
      )}
      <Steps
        currentStep={step}
        steps={[
          { title: "Connect Wallet" },
          { title: "Approval" },
          { title: "Make bet" },
          { title: "Completed" }
        ]}
      />

      {statusMessage.show && (
        <div className="mt-12">
          <MessageBox type={statusMessage.type} message={statusMessage.message} />
        </div>
      )}
      {verifyGate}
    </SC.Container>
  );
};

export default ActiveBetBody;
