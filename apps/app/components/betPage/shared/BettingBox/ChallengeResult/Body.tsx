import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { shallowEqual } from "react-redux";
import { toast } from "react-toastify";
import { useLingui } from "@lingui/react/macro";
import assert from "assert";
import networkConfig from "config/networkConfig";
import { useEthersSigner } from "connectors/ethers";
import { Signer } from "ethers";
import { useEligibilityPass } from "hooks/useEligibilityPass";
import { usePaymentAssetBalance } from "hooks/usePaymentAssetBalance";
import usePersistTxToast from "hooks/usePersistTxToast";
import { useWagmiParams } from "hooks/useWagmiParams";
import { useAppDispatch, useAppSelector } from "redux/store";
import { CHAINS } from "utils/chains";
import { colors } from "utils/colors";
import { BASE10, convertNumToBigInt, isCorrectNetwork, showError, SIX_DECIMAL } from "utils/helpers";
import { isNativePaymentToken, nativeMsgValue } from "utils/nativeAsset";
import notify from "utils/notify";
import { LogType, OutcomeWithColorI } from "utils/types.type";
import { paymentTokenLabel } from "utils/walletNetwork";
import { erc20Abi } from "viem";
import { useAccount, useReadContract } from "wagmi";
import { anchorEvidence } from "lib/challenge/anchorEvidence";
import { bondUsdErc20Token, challengeSetResult } from "web3Api/platformContract";
import { increaseTokenAllowance } from "web3Api/tokenContract";

import { setChosenBet } from "components/betPage/ducks";
import { webAppReducerActions } from "components/ducks";
import InfoModal from "components/shared/Modals/InfoModal";
import Steps from "components/shared/Steps";

import BetOptions from "../shared/BetOptions";
import ConfirmButton from "../shared/ConfirmButton";
import * as SC from "../shared/StyledComponents";

const CHALLENGE_BOND_USD_AMOUNT = 100;
const NATIVE_BOND_DECIMALS = 18;

type StepsT = 0 | 1 | 2 | 3 | 4;

const ChallengeBetResultBody = () => {

  const { persistTxToast } = usePersistTxToast();
  const { ensurePass, verifyGate } = useEligibilityPass();

  const { vmId, evidenceVmId, winningOutcomeIndex, outcomes, chosenBetIndex, creatorId } = useAppSelector((state) => {
    const { virtualMarket, chosenBet, creatorAddress } = state.betPageReducer;
    return {
      winningOutcomeIndex: virtualMarket?.winningOutcome?.index,
      outcomes: virtualMarket?.outcomes,
      chosenBetIndex: chosenBet?.index,
      vmId: virtualMarket?.id,
      evidenceVmId: virtualMarket?.intId ?? virtualMarket?.id,
      creatorId: creatorAddress || virtualMarket?.creator?.id,
    };
  }, shallowEqual);

  const dispatch = useAppDispatch();

  const { isConnected, address, chainId } = useAccount();
  const signer = useEthersSigner();
  const wagmiParams = useWagmiParams();
  
  const [outcomeData, setOutcomeData] = useState<OutcomeWithColorI[]>([]);
  const [bondToken, setBondToken] = useState<string>('');
  const [step, setStep] = useState<StepsT>(0);
  const [title, setTitle] = useState<string>("");
  const [evidenceText, setEvidenceText] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const mineToastId = useRef<any>(null);
  const {t} = useLingui();

  const isRightNetwork = isCorrectNetwork(chainId);
  const isMarketCreator = Boolean(
    address && creatorId && address.toLowerCase() === creatorId.toLowerCase()
  );
  const hasEvidence = Boolean(evidenceText.trim() || evidenceUrl.trim());

  const platformContractAddress = networkConfig.platformContractAddress as unknown as `0x${ string }`;
  const nativeBond = isNativePaymentToken(bondToken);
  const bondDecimals = nativeBond ? NATIVE_BOND_DECIMALS : SIX_DECIMAL;

  const paymentTokenBalance = usePaymentAssetBalance({
    address,
    token: bondToken ? (bondToken as unknown as `0x${ string }`) : undefined,
    chainId: networkConfig.networkId,
  });

  const paymentTokenUserAllowance = useReadContract({
    address: bondToken as unknown as `0x${ string }`,
    abi: erc20Abi,
    functionName: "allowance",
    chainId: networkConfig.networkId,
    args: [address as unknown as `0x${ string }`, platformContractAddress],
    query: { enabled: !!address && !!bondToken && !nativeBond },
  });

  useEffect(() => {
    const fetchData = async () => {
      if (signer) {
        const token = await bondUsdErc20Token(signer);
        setBondToken(token);
      }
    };
    fetchData();
  }, [signer]);

  useEffect(() => {
    const data = [];

    if (winningOutcomeIndex !== null && outcomes) {
      for (let i = 0; i < outcomes.length; i++) {
        const outcome = outcomes[i];
        const colorIndex = i % 16;
        if (outcome.index !== winningOutcomeIndex) {
          data.push({ ...outcome, color: colors[colorIndex], index: outcome.index + 1 });
        }
      }
      setOutcomeData(data);
    }
  }, [winningOutcomeIndex, outcomes]);

  useLayoutEffect(() => {
    if (outcomeData.length > 0) {
      dispatch(setChosenBet(outcomeData[0]));
    }
  }, [outcomeData]);

  useLayoutEffect(() => {
    (async () => {
      try {
        if (!isConnected) setStep(1);
        if (isConnected && !isRightNetwork) setStep(2);
        if (nativeBond && isConnected && isRightNetwork) {
          setTitle(`Challenge the set result`);
          setStep(3);
          return;
        }
        if (isConnected && signer && isRightNetwork) {
          if (paymentTokenUserAllowance.data) {
            const amount = convertNumToBigInt(BASE10, SIX_DECIMAL, CHALLENGE_BOND_USD_AMOUNT);

            if (paymentTokenUserAllowance.data < BigInt(amount.toString())) {
              setTitle(`Allow to use your ${paymentTokenLabel("USDC")}`);
              setStep(2);
              return;
            } else {
              setTitle(`Challenge the set result`);
              setStep(3);
              return;
            }
          }
        }
        if (isConnected && isRightNetwork) {
          setTitle(`Challenge the set result`);
          setStep(3);
        }
      } catch (error) {
        notify(error, LogType.ERROR);
      }
    })();
  }, [isConnected, address, nativeBond, isRightNetwork, signer, paymentTokenUserAllowance.data?.toString()]);


  const isUserSanctioned = useAppSelector((state) => state.webAppReducer.sanctioned.isUserSanctioned);

  const handleChallenge = async (accountSigner: Signer): Promise<any> => {
    try {
      if (isMarketCreator) return toast.error("The market creator cannot challenge this result");
      if (!vmId) return;
      if (!address) return toast.error("Connect a wallet to challenge");
      if (!hasEvidence) return toast.error("Add evidence text or a URL before challenging");
      if (!bondToken) return toast.error("Unable to read challenge bond token");

      if (isUserSanctioned) {
        return dispatch(webAppReducerActions.setIsSanctionedModalOpen(true));
      }

      if (!chosenBetIndex && chosenBetIndex !== 0) return toast.error("Please select an outcome");
      const chosenIndex = chosenBetIndex - 1;

      dispatch(webAppReducerActions.setIsConfirmButtonLoading(true));

      const eligibility = await ensurePass();

      const bondAmount = convertNumToBigInt(BASE10, bondDecimals, CHALLENGE_BOND_USD_AMOUNT);
      if (nativeBond) {
        const balanceValue = paymentTokenBalance.data?.value;
        if (paymentTokenBalance.isLoading || paymentTokenBalance.isError || balanceValue === undefined) {
          dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
          return toast.error(`Unable to read ${paymentTokenLabel("USDC", bondToken)} balance`);
        }
        if (balanceValue < BigInt(bondAmount.toString())) {
          dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
          return toast.error(`Insufficient ${paymentTokenLabel("USDC", bondToken)} balance`);
        }
      }

      const anchored = await anchorEvidence({
        vmId: String(evidenceVmId),
        challenger: address,
        proposedOutcomeIndex: chosenIndex,
        evidenceText,
        evidenceUrl,
      });

      const hash = await challengeSetResult(
        accountSigner,
        vmId,
        chosenIndex,
        eligibility,
        anchored.evidenceHash,
        wagmiParams,
        nativeMsgValue(bondToken, bondAmount),
      );

      if (hash) {
        dispatch(webAppReducerActions.setSentTransactionHash(hash));

        mineToastId.current = persistTxToast("Challenge transaction waiting to be mined at", hash);
        setStep(4);

      }
    } catch (error: any) {
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
      const { shortMessage, longMessage } = showError(error);
      toast.error(shortMessage);
      notify(`Challenging bet failed with: ${ longMessage.toString() }`, LogType.ERROR);
    }
  };


  const increaseAllowance = async () => {
    try {
      assert(signer, "signer === null");
      assert(address, "address === null");

      if (isUserSanctioned) {
        return dispatch(webAppReducerActions.setIsSanctionedModalOpen(true));
      }

      const amount = convertNumToBigInt(BASE10, bondDecimals, CHALLENGE_BOND_USD_AMOUNT);

      const balanceValue = paymentTokenBalance.data?.value;
      if (paymentTokenBalance.isLoading || paymentTokenBalance.isError || balanceValue === undefined) {
        return toast.error(`Unable to read ${paymentTokenLabel("USDC", bondToken)} balance`);
      }

      if (balanceValue < BigInt(amount.toString())) {
        return toast.error(`Insufficient ${paymentTokenLabel("USDC", bondToken)} balance`);
      }

      if (nativeBond) {
        dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
        return;
      }
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(true));

      const hash = await increaseTokenAllowance({
        signer: signer,
        tokenAddress: CHAINS[networkConfig.networkId].usdcAddress,
        spender: platformContractAddress,
        wagmiParams,
      });

      if (hash) {
        persistTxToast("Approval waiting to be mined at", hash);
        dispatch(webAppReducerActions.setSentTransactionHash(hash));
      }
    } catch (error) {
      dispatch(webAppReducerActions.setIsConfirmButtonLoading(false));
      const { shortMessage } = showError(error);
      toast.error(shortMessage);
    }
  };

  return (
    <SC.Container>
      <header className="relative mb-5 w-full text-center text-3xl text-deepGray">
        <div className="flex justify-center">
          <SC.Title className="!relative !mr-0 !mt-0">
            Challenge the bet result outcome
            <InfoModal
              text="The bet creator has set the result.
                             If you disagree with this result, please suggest the correct result below and attach evidence."
              toolTipClassName="!absolute !-right-6 -top-4 -translate-y-1/2"
            />
          </SC.Title>
        </div>
      </header>
      <section>
        {address ? <BetOptions data={outcomeData} /> : ""}

        <label className="mb-3 block text-left text-sm text-deepGray">
          Evidence
          <textarea
            value={evidenceText}
            onChange={(event) => setEvidenceText(event.target.value)}
            rows={4}
            disabled={isMarketCreator}
            placeholder="Explain why the set result is wrong"
            className="mt-1 w-full rounded-md border border-gray-300 p-3 text-sm text-black disabled:opacity-60"
          />
        </label>
        <label className="mb-4 block text-left text-sm text-deepGray">
          Evidence URL (optional)
          <input
            type="url"
            value={evidenceUrl}
            onChange={(event) => setEvidenceUrl(event.target.value)}
            disabled={isMarketCreator}
            placeholder="https://"
            className="mt-1 w-full rounded-md border border-gray-300 p-3 text-sm text-black disabled:opacity-60"
          />
        </label>
        {isMarketCreator ? (
          <p className="mb-3 text-center text-sm text-red-700">
            The market creator cannot challenge this result.
          </p>
        ) : null}

        {step === 2 && signer ? (
          <ConfirmButton onClicking={increaseAllowance} disabled={isMarketCreator}>
            {title}
          </ConfirmButton>
        ) : (
          <ConfirmButton
            onClicking={handleChallenge}
            disabled={isMarketCreator || (Boolean(address) && !hasEvidence)}
            info={t`Note: You need to deposit USD
          100 to challenge the result. If incorrectly challenged, you lose USD
          100. If correctly challenges, you receive back the USD 100. Evidence is anchored before the challenge transaction.`}
          >
            {title}
          </ConfirmButton>
        )}
        <Steps
          currentStep={step}
          steps={[{ title: t`Connect Wallet` }, { title: t`Approval` }, { title: t`Challenge` }, { title: t`Completed` }]}
        />
      </section>
      {verifyGate}
    </SC.Container>
  );
};

export default ChallengeBetResultBody;
