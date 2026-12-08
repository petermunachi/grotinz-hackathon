import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { shallowEqual } from 'react-redux';
import { toast } from 'react-toastify';
import sdk from '@farcaster/miniapp-sdk';
import { Trans, useLingui } from '@lingui/react/macro';
import assert from 'assert';
import { BigNumber as BigDecimal } from "bignumber.js";
import networkConfig from 'config/networkConfig';
import { useEthersSigner } from 'connectors/ethers';
import { Signer } from 'ethers';
import { useEligibilityPass } from 'hooks/useEligibilityPass';
import { usePaymentAssetBalance } from 'hooks/usePaymentAssetBalance';
import usePersistTxToast from 'hooks/usePersistTxToast';
import useReferrerAddress from 'hooks/useReferrerAddress';
import { useWagmiParams } from 'hooks/useWagmiParams';
import moment from 'moment';
import { useAppDispatch, useAppSelector } from 'redux/store';
import { CHAINS } from 'utils/chains';
import { calculateBeta, convertNumToBigInt, formatWithCommas, isCorrectNetwork, isCountryBlocked, showError, toFixedIfNecessary, UNSPECIFIED_ZERO, validateAmountPrecision, ZERO } from 'utils/helpers';
import { isNativePaymentToken, nativeMsgValue } from 'utils/nativeAsset';
import notify from 'utils/notify';
import toastWithHashLink from 'utils/toastWithHashLink';
import { LogType, StatusMessage } from 'utils/types.type';
import { paymentSymbolText, paymentTokenLabel } from 'utils/walletNetwork';
import { erc20Abi } from "viem";
import { useAccount, useReadContract, useTransactionReceipt } from 'wagmi';
import { cancelVirtualMarket, commitToVirtualMarket } from 'web3Api/platformContract';
import { increaseTokenAllowance } from 'web3Api/tokenContract';

import { webAppReducerActions } from 'components/ducks';
import BorderButton from 'components/shared/Buttons/BorderButton';
import CheckboxWithLabel from 'components/shared/CheckBox';
import InfoModal from 'components/shared/Modals/InfoModal';
import Steps from 'components/shared/Steps';
import TimeInSelectedTimeZone from 'components/shared/TimeInSelectedTimeZone';

import BetChart from '../DesktopBetPage/BetChart';
import { setChosenBet, setIsShowPaymentTokenInsufficient } from '../ducks';
import BetReminder from '../shared/BetReminder';
import BetShare from '../shared/BetShare';
import BetOptions from '../shared/BettingBox/shared/BetOptions';

type StepsT = 0 | 1 | 2 | 3 | 4;

const ActiveBet = () => {
  
    const [potentialWinning, setPotentialWinning] = useState<string | null>(null);
    const [closingReason, setClosingReason] = useState<string>("");
    const [isCancelButtonLoading, setIsCancelButtonLoading] = useState<boolean>(false);

    const { persistTxToast } = usePersistTxToast();
    const referrerAddress = useReferrerAddress();
    
    const signer = useEthersSigner();
    const { address, isConnected, chainId } = useAccount();
    const {t} = useLingui();
    const wagmiParams = useWagmiParams();
    const { ensurePass, verifyGate } = useEligibilityPass();
    
    const platformContractAddress = networkConfig.platformContractAddress as unknown as `0x${ string }`;

    const { paymentToken, optionalMaxCommitmentAmount, optionalMinCommitmentAmount, chosenBet, betData, vf, isUserAdmin } =
      useAppSelector((state) => {
        const { virtualMarket: vf, chosenBet, betData, isUserAdmin } = state.betPageReducer;
        return {
          paymentToken: vf?.paymentToken,
          optionalMaxCommitmentAmount: vf?.optionalMaxCommitmentAmount,
          optionalMinCommitmentAmount: vf?.optionalMinCommitmentAmount,
          chosenBet,
          betData,
          vf,
          betDescription: vf?.description,
          intId: vf?.id,
          isUserAdmin: isUserAdmin,
        };
      }, shallowEqual);

      let beta;
      if (chosenBet?.virtualMarket) {
        beta = calculateBeta(Number(chosenBet.virtualMarket.tOpen), Number(chosenBet.virtualMarket.tClose), chosenBet.virtualMarket.betaOpen);
      }
  
    const dispatch = useAppDispatch();
  
    const [inputValue, setInputValue] = useState<string>("0");
    const [isCheckboxClicked, setIsCheckboxClicked] = useState<boolean>(false);
    const [step, setStep] = useState<StepsT>(0);
    const [inputError, setInputError] = useState<string | null>(null);
    const [isApprovalActive, setIsApprovalActive] = useState<boolean>(false);
    const [approvalTxHash, setApprovalTxHash] = useState<string | null>(null);
  
    const [statusMessage, setStatusMessage] = useState<StatusMessage>({
      show: false,
      type: "",
      message: "",
    });
  
    const handleOnChange = (newValue?: any) => {
      if (newValue.value) dispatch(setChosenBet(newValue.value));
    };
  
    useEffect(() => {
      if (betData) dispatch(setChosenBet(betData[0]));
    }, []);
  
    const options = betData.map((option) => ({
      label: <BetOptions.Label betOption={option} hasPercentage />,
      value: option,
    }));
  
    const selectedOption = useMemo(
      () => ({
        label: <BetOptions.Label betOption={chosenBet} />,
        value: chosenBet,
      }),
      [chosenBet]
    );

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
  
    const {
        totalSupply = "0",
        paymentTokenSymbol,
        bonusAmount,
        creationFeeRate,
        tResultSetMin,
        min,
        max
      } = useAppSelector((state) => {
        const { creationFeeRate, totalSupply, paymentToken, bonusAmount, tResultSetMin, optionalMinCommitmentAmount: min, optionalMaxCommitmentAmount: max } = state.betPageReducer?.virtualMarket || {};
        return {
          creationFeeRate,
          totalSupply,
          paymentTokenSymbol: paymentSymbolText(paymentToken?.symbol, paymentToken?.address),
          bonusAmount: bonusAmount,
          tResultSetMin,
          min,
          max,
        };
      }, shallowEqual);
  
    const startingPot = useMemo(() => {
      if (bonusAmount) {
        return new BigDecimal(bonusAmount);
      } else return "";
    }, [bonusAmount]);


    const formatUSDTBalance = () => {
      if (!paymentTokenBalance.data) return "$0.00";
      
      const balance = parseFloat(paymentTokenBalance.data.formatted);
      const displayBalance = Math.min(balance, 1000000);
      
      return `$${displayBalance.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`;
    };
  
    const rake = useMemo(() => {
      if (creationFeeRate) {
        const rake = new BigDecimal(creationFeeRate).multipliedBy(100);
        return rake?.toNumber().toFixed(2);
      } else return "";
    }, [creationFeeRate]);
  
    const quickAmounts = [10, 50, 100, 150, 200];
    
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
  
      useEffect(() => {
        const value = Number(inputValue);
        if (value > 0) {
          if (min !== null && value < Number(min)) {
            setInputError(`Minimum Bet: ${min}`);
          } else if (max !== null && value > Number(max)) {
            setInputError(`Maximum Bet: ${max}`);
          } else {
            setInputError(null);
          }
        } else {
          setInputError(null);
        }
      }, [inputValue, min, max]);
  
    const sentTransactionHash = useAppSelector((state) => state.webAppReducer.sentTransactionHash);
  
    const { isError, isSuccess, isLoading } = useTransactionReceipt({
      chainId: networkConfig.networkId,
      hash: (approvalTxHash || sentTransactionHash) as `0x${ string }` | undefined,
    });

    const approvalToastId = useRef<any>();

    useEffect(() => {
      if (!isApprovalActive) {
        return;
      }

      if (isLoading) {
        if (!toast.isActive(approvalToastId.current)) {
          approvalToastId.current = toast.loading("Awaiting approval confirmation...");
        }
        return;
      }

      if (isError) {
        if (approvalToastId.current) {
          toast.dismiss(approvalToastId.current);
        }
        toast.error("Approval transaction failed.");
        dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
        setIsApprovalActive(false);
      }

      if (isSuccess) {
        if (approvalToastId.current) {
          toast.dismiss(approvalToastId.current);
        }
        toast.success("Approval successful.", {
          autoClose: 3000
        });
        
        executeCommitment(signer as Signer);
        setApprovalTxHash(null);
        setIsApprovalActive(false);
      }

    }, [isLoading, isSuccess, isError, isApprovalActive, dispatch]);
  
    useEffect(() => {
      if(isApprovalActive) return;

      if (isError || isSuccess) {
        const msgData = isError ?
          { msg: t`Unable to mined transaction`, type: "error" } :
          { msg: t`Transaction mined successfully`, type: "success" };
  
        toastWithHashLink({
          msg: msgData.msg,
          hash: sentTransactionHash as unknown as any,
          type: msgData.type as unknown as any
        });
  
        dispatch(webAppReducerActions.setSentTransactionHash(undefined));
        dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
      }
    }, [isError, isSuccess]);
  
    useEffect(() => {
      if (isError || isSuccess) {
        if (mineToastId && mineToastId.current) toast.dismiss(mineToastId.current);
  
        setInputValue("");
        dispatch(setChosenBet(betData[0]));
      }
    }, [isError, isSuccess]);
    
      useLayoutEffect(() => {
        (async () => {
          try {
            if (!isConnected) setStep(1);
            if (isConnected && !isRightNetwork) setStep(2);
            if (nativePayment && isConnected && isRightNetwork) {
              setStep(3);
              return;
            }
            if (isConnected && inputValue && signer && isRightNetwork) {
              if (paymentToken && paymentTokenUserAllowance.data?.toString()) {
                const amount = convertNumToBigInt(10, paymentToken.decimals, inputValue);
                if (paymentTokenUserAllowance.data <= BigInt(amount.toString())) {
                  setStep(2);
                  return;
                } else {
                  setStep(3);
                  return;
                }
              }
            }
            if (isConnected && isRightNetwork) {
              setStep(3);
            }
          } catch (error) {
            notify(error, LogType.ERROR);
          }
        })();
      }, [isConnected, address, inputValue, nativePayment, isRightNetwork, paymentToken, paymentTokenUserAllowance.data?.toString()]);
    
      const makeBetSuccessMsg = (hash: string) => {
        return setStatusMessage({
          show: true,
          type: "success",
          message: (
            <a
              target="_blank"
              rel="noreferrer"
              href={`${ CHAINS[networkConfig.networkId].blockExplorerUrls }/tx/${ hash }`}
              className="ml-2 flex items-center font-bold gap-2 text-coolBlue"
            >
              View Transaction
            </a>
          ),
        });
      };
      const isUserSanctioned = useAppSelector((state) => state.webAppReducer.sanctioned.isUserSanctioned);

      const executeCommitment = async (accountSigner: Signer): Promise<any> => {
        try {
          if (Number(inputValue) <= 0) return toast.error("Commitment amount must be greater than zero");
          if (!chosenBet) return toast.error("Please select a betting option");
          if (inputValue === "") return toast.error("Please enter your betting amount");
          if (!isCheckboxClicked) return toast.error("Please accept our Terms and condition to make a bet");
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
    
          const bigDecimalAmount = new BigDecimal(inputValue);
    
          assert(optionalMinCommitmentAmount !== undefined);
          assert(optionalMaxCommitmentAmount !== undefined);
          assert(paymentToken !== undefined);
          assert(paymentToken.symbol !== undefined);
    
          if (bigDecimalAmount.eq(0)) return toast.error(`Bet amount cannot be 0 ${paymentTokenLabel(paymentToken.symbol, paymentToken.address)}`);
    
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

          const commitmentBalance = paymentTokenBalance.data?.value;
          if (paymentTokenBalance.isLoading || paymentTokenBalance.isError || commitmentBalance === undefined) {
            return toast.error(t`Unable to read ${paymentTokenLabel(paymentToken.symbol, paymentToken.address)} balance`);
          }

          if (amount.gt(commitmentBalance)) {
            dispatch(setIsShowPaymentTokenInsufficient(true));
            return toast.error(t`Insufficient ${paymentTokenLabel(chosenBet.virtualMarket.paymentToken.symbol, chosenBet.virtualMarket.paymentToken.address)} balance`);
          }
    
          const chosenBetIndex = Number(chosenBet.index) - 1;

          const eligibility = await ensurePass();

          const hash = await commitToVirtualMarket(
            accountSigner,
            amount,
            chosenBet.virtualMarket.id,
            chosenBetIndex,
            UNSPECIFIED_ZERO,
            referrerAddress,
            eligibility,
            wagmiParams,
            nativeMsgValue(chosenBet.virtualMarket.paymentToken.address, amount)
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
          notify(`Making commitment failed with: ${longMessage.toString()}`, LogType.ERROR);
        } finally {
          dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
        }
      };
    
      const handleMakeBet = async (accountSigner: Signer): Promise<any> => {
        dispatch(webAppReducerActions.setIsConfirmButtonLoading(true));
        try {
          assert(signer, "signer === null");
          if (!isCheckboxClicked) return toast.error(t`Please accept our Terms and condition to make a bet`);
          if (!chosenBet) return toast.error(t`Please select a betting option`);

          const input = validateAmountPrecision(inputValue, 2);
          const inputNumber = parseFloat(input);

          const balanceValue = paymentTokenBalance.data?.value;
          if (paymentTokenBalance.isLoading || paymentTokenBalance.isError || balanceValue === undefined) {
            return toast.error(t`Unable to read ${paymentTokenLabel(chosenBet.virtualMarket.paymentToken.symbol, chosenBet.virtualMarket.paymentToken.address)} balance`);
          }

          if (!isNaN(inputNumber)) {
            const amount = convertNumToBigInt(10, chosenBet.virtualMarket.paymentToken.decimals, input);
            if (balanceValue < BigInt(amount.toString())) {
              return toast.error(t`Insufficient ${paymentTokenLabel(chosenBet.virtualMarket.paymentToken.symbol, chosenBet.virtualMarket.paymentToken.address)} balance`);
            }
          }

          if (step === 2 && !isNativePaymentToken(chosenBet.virtualMarket.paymentToken.address)) {
            setIsApprovalActive(true);

            const approvalHash = await increaseTokenAllowance({
              signer: signer,
              tokenAddress: chosenBet.virtualMarket.paymentToken.address,
              spender: platformContractAddress,
              wagmiParams,
            });
            setApprovalTxHash(approvalHash);

            return;
          } else {
            await executeCommitment(accountSigner);
          }
        } catch (error: any) {
          dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
          const { shortMessage, longMessage } = showError(error);
          setStatusMessage({ show: true, type: "error", message: shortMessage });
          notify(`Operation failed: ${longMessage.toString()}`, LogType.ERROR);
        } finally {
          dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
        }
      };
    
      // vf.optionalMinCommitmentAmount can be string | null | undefined
      // optionalMinCommitmentAmount field was not included on GraphQL query => undefined
      // optionalMinCommitmentAmount field WAS included on query && VF-creator DID NOT set minimum => null
      // optionalMinCommitmentAmount field WAS included on query && VF-creator DID set minimum => string
      assert(optionalMinCommitmentAmount !== undefined);
      assert(optionalMaxCommitmentAmount !== undefined);
  
      const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!paymentToken) return;

        let value = e.target.value;

        value = value.replace(/[^0-9.]/g, '');
        const parts = value.split('.');
        if (parts.length > 2) {
          value = parts[0] + '.' + parts.slice(1).join('');
        }

        if (value.length > 1 && value.startsWith('0') && !value.startsWith('0.')) {
          value = value.substring(1);
        }

        const input = validateAmountPrecision(value, 2);

        const inputNumber = parseFloat(input);

        if (!isNaN(inputNumber) && inputNumber > 1_000_000_000) {
          setInputValue("1000000000");
          return;
        }

        setInputValue(input);
      };
  
      const handleMaxClick = () => {
        if (!paymentTokenBalance.data) return;
        
        const balance = parseFloat(paymentTokenBalance.data.formatted);
        const amountToSet = Math.min(balance, 1000000);
        const maxAmount = String(amountToSet);
        
        if (paymentToken) {
          const correctInputValue = validateAmountPrecision(maxAmount, 2);
          setInputValue(correctInputValue);
        } else {
          setInputValue(maxAmount);
        }
      };

      const formatTotalSupply = (totalSupply: string) => {
        const result = toFixedIfNecessary(totalSupply);

        if (result) {
          if (React.isValidElement(result)) {
            return formatWithCommas((result.props as { text: string }).text || '0');
          }
          return formatWithCommas(result as any);
        }
        
        return result;
      };

      const handleCloseBet = async (accountSigner: Signer): Promise<any> => {
        setIsCancelButtonLoading(true);
        try {
          if (!vf) return toast.error("Virtual market not found");
          
          const hash = await cancelVirtualMarket(
            accountSigner,
            vf.id,
            closingReason,
            wagmiParams
          );

          if (hash) {
            dispatch(webAppReducerActions.setSentTransactionHash(hash));

            mineToastId.current = persistTxToast("Commitment transaction waiting to be mined at", hash);
          }
          return hash;
        } catch (error: any) {
          const { shortMessage, longMessage } = showError(error);
          setStatusMessage({ show: true, type: "error", message: shortMessage });
          notify(`Making commitment failed with: ${longMessage.toString()}`, LogType.ERROR);
        } finally {
          setIsCancelButtonLoading(false);
        }
      };

      const handleExternalRedirection = async (url: string) => {
          try {
            const isInMiniApp = await sdk.isInMiniApp();
      
            if (isInMiniApp) {
              await sdk.actions.openUrl({ url });
            } else {
              window.open(url, "_blank");
            }
          } catch (error) {
            // eslint-disable-next-line no-console
            console.error("Error handling external link:", error);
            window.open(url, "_blank");
          }
        };

  return (
    <>
      <div className="flex justify-between items-start border-b-2 pb-6">
        <div>
          <h2 className="text-xl font-medium mb-2">Pool</h2>
          <div className="flex items-baseline gap-2 pt-3">
            <span className="text-2xl md:text-4xl">{totalSupply ? formatTotalSupply(totalSupply) : ""}</span>
            <span className="text-base md:text-2xl font-light">{paymentTokenSymbol}</span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-sm text-gray-600">{rake}% Host</span>
            <div className="w-4 h-4 rounded-full flex items-center justify-center">
              <InfoModal
                text={t`This is the hosting fee charged on this prediction market by the market owner.`}
                iconSize={16}
                placement="top"
                hasPortal
              />
            </div>
          </div>
          <div className="mt-3 text-sm text-gray-600">
            {startingPot && startingPot?.isGreaterThan(new BigDecimal(0)) ? (
              <Trans>Starting Pot {startingPot.toFixed(2)} {paymentTokenSymbol}</Trans>
            ) : (
              <></>
            )}
          </div>
        </div>
        
        <div className="flex flex-col items-start">
          <h3 className="text-xl font-medium text-gray-800 mb-2">
            <Trans>
              Result Date
            </Trans>
          </h3>
          <div className="text-sm text-gray-900 font-medium pt-3">
            {tResultSetMin && <TimeInSelectedTimeZone time={tResultSetMin} format="DD MMM YYYY" />}
          </div>
          <div className="text-sm text-gray-500">
            {tResultSetMin && <TimeInSelectedTimeZone time={tResultSetMin} format="hh:mm A" />}
          </div>
        </div>
      </div>

      <div className="mb-6 border-b-slate-600">
        <h3 className="text-base font-medium text-gray-800 mb-2 mt-2"><Trans>Current stats</Trans></h3>
        <BetChart />
      </div>

      <div className="mt-6">
        <h3 className="text-base font-medium text-gray-800 mb-3"><Trans>Bet on</Trans></h3>
        <div className="flex gap-2">
          {options.length > 2 ? (
            <BetOptions data={betData} />
          ) : (
            options.map((option) => (
              <BorderButton
                key={option.value.index}
                className={`w-full py-4 !rounded-lg border-none text-sm font-bold capitalize transition-colors active:shadow-none ${
                  option.value.index === selectedOption.value?.index
                    ? option.value.color.toLowerCase() === 'red'
                      ? 'bg-[#FFBFCB] hover:bg-[#FFBFCB] ring-1 ring-black'
                      : 'bg-[#C0FFAF] hover:bg-[#C0FFAF] ring-1 ring-black'
                    : option.value.color.toLowerCase() === 'green'
                      ? 'bg-gray-200 hover:bg-[#C0FFAF]'
                      : 'bg-gray-200 hover:bg-[#FFBFCB]'
                }`}
                onClick={() => handleOnChange(option)}
              >
                {option.value.title}
              </BorderButton>
            ))
          )}
        </div>
      </div>

      <div className="mt-6">
        <h3 className="text-base font-medium text-[#1E1E1E] mb-3"><Trans>Amount</Trans></h3>
        <div className="relative">
          <input
            type="number"
            value={inputValue}
            onChange={handleInputChange}
            className="w-full px-4 pt-4 pb-8 text-3xl font-light border border-[#D2D2D2] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            placeholder="0"
            onWheel={(e) => (e.target as HTMLInputElement).blur()}
          />
          <div className="absolute right-4 top-4 flex items-center gap-2">
            <span className="text-lg font-light text-[#1E1E1E]">{paymentSymbolText(paymentToken?.symbol, paymentToken?.address)}</span>
            <button
              onClick={handleMaxClick}
              className="py-1 px-2 bg-[#EDBFFF] text-black rounded-full text-sm font-medium hover:bg-purple-300 transition-colors"
            >
              <Trans>MAX</Trans>
            </button>
          </div>
          <div className="absolute right-4 bottom-2 text-sm truncate text-[#929292]">
            <Trans>Balance</Trans>: {formatUSDTBalance()}
          </div>
        </div>

        <div className="h-6 my-1">
          {inputError ? (
            <p className="text-sm text-right text-red">
              {inputError} {paymentSymbolText(chosenBet?.virtualMarket.paymentToken.symbol, chosenBet?.virtualMarket.paymentToken.address)}
            </p>
          ) : (
            potentialWinning && Number(inputValue) > 0 && (
              <p className="text-sm text-right text-[#1E1E1E]">
                <Trans>Potential Winnings</Trans>: {" "}
                  <span className="font-bold">
                    {potentialWinning} {paymentSymbolText(chosenBet?.virtualMarket.paymentToken.symbol, chosenBet?.virtualMarket.paymentToken.address)}
                  </span>
              </p>
            )
          )}
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {quickAmounts.map((amount) => (
          <button
            key={amount}
            onClick={() => setInputValue(String(Number(inputValue) + Number(amount)))}
            className="flex-1 py-2 bg-bgGray text-[#1E1E1E] rounded-[10px] hover:bg-gray-200 transition-colors text-sm"
          >
            {amount}
          </button>
        ))}
      </div>

      <div className="flex flex-row items-center justify-between mb-6 mx-auto">
        <div className="flex flex-row items-center justify-center gap-1">
          <p><Trans>Booster</Trans></p>
          <InfoModal
            text={t`This shows your early betting advantage. The higher the Booster, the greater your potential return compared to later bets. The earlier you bet, the higher your reward if you're correct. View Help Center for more info`}
            iconSize={16}
            placement="top"
            hasPortal
          />
      </div>
      <p className="font-semibold">x{beta?.toFixed(2) || 0}</p>
    </div>

      <div className="border-b-2 pb-6">
        <div className="pb-3 pl-2">
          <CheckboxWithLabel
            onChange={() => setIsCheckboxClicked(!isCheckboxClicked)}
            value={isCheckboxClicked}
            name="terms-and-agreements-checkbox"
            text={
              <Trans>
                I Agree to{" "}
                <button type="button" className="text-coolBlue" onClick={() => handleExternalRedirection("#")}>
                  Terms and Conditions
                </button>
              </Trans>
            }
            />
        </div>
        <BorderButton
          className="w-full bg-[#1E1E1E] text-white"
          disabled={!isConnected || !!inputError || inputValue === "" || !isCheckboxClicked}
          isLoading={useAppSelector((state) => state.webAppReducer.isConfirmButtonLoading)}
          onClick={() => handleMakeBet(signer as Signer)}
        >
          <Trans>Place Bet</Trans>
        </BorderButton>
         {isUserAdmin ? (
            <div className="mt-4">
              <input
                type="text"
                placeholder="Reason to close Bet"
                className="w-full px-4 py-2 text-base font-light border border-[#D2D2D2] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-2"
                value={closingReason}
                onChange={(e) => setClosingReason(e.target.value)}
              />
              <BorderButton
                className="w-full bg-red text-white"
                onClick={() => handleCloseBet(signer as Signer)}
                disabled={!closingReason.trim()}
                isLoading={isCancelButtonLoading}
                >
                Close this market
              </BorderButton>
            </div>
          ) : (
            <></>
          )}
      </div>

      <div className="md:pt-0 pt-6">
        <Steps
          currentStep={step}
          steps={[
            { title: t`Connect Wallet` },
            { title: t`Approval` },
            { title: t`Make bet` },
            { title: t`Completed` }
          ]}
        />
      </div>

      <div className="pt-1 border-b-2 pb-6">
        {statusMessage.show && (
          <button
            type="button"
            className={`flex !w-fit items-center !mt-5 !capitalize ${statusMessage.type === "success" ? "text-coolBlue" : "text-red"} font-bold`}
          >
            <p className="text-sm">{statusMessage.message}</p>
            </button>
        )}
      </div>

      <div className="flex flex-row justify-between gap-2 mt-4">
        <BetShare />
        {tResultSetMin && moment.unix(+tResultSetMin).isAfter() ? (
          // <BorderButton
          //   className={`w-fit h-fit md:py-2 md:px-5 !rounded-full bg-transparent border-[#BEDAFF] text-sm font-bold transition-colors active:shadow-none`}
          //   icon={<FiSend />}
          // >
          // </BorderButton>
          <div className="md:mt-3">
            <BetReminder />
          </div>
        ) : (
          <></>
         )}
      </div>
      {verifyGate}
    </>
  );
};

export default ActiveBet;