import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Trans } from "@lingui/react/macro";
import useConnectWallet from "hooks/useConnectWallet";
import {
  CreateMarketReadinessState,
  CreateMarketTxStage,
} from "hooks/useCreateMarketReadiness";
import useResponsive from "hooks/useResponsive";
import Head from "next/head";
import { useAppSelector } from "redux/store";
import { useAccount } from "wagmi";

import { nextStep, previousStep, setStep } from "components/createBetPage/ducks";
import CreateBetConnectWallet from "components/createBetPage/Main/CreateBetConnectWallet";
import { ConfigureBetOptionsForm } from "components/createBetPage/Main/make-prediction/configureOptions";
import { EventInformationForm } from "components/createBetPage/Main/make-prediction/EventInformation";
import FooterWithProgress from "components/createBetPage/Main/make-prediction/Layout/ProgressBar";
import BetReviewDetails from "components/createBetPage/Main/make-prediction/ReviewDetails/BetReviewDetails";
import { SetRulesBetForm } from "components/createBetPage/Main/make-prediction/setrules/SetRulesBetForm";
import CreateMarketRequirementsBanner from "components/createBetPage/Main/make-prediction/shared/CreateMarketRequirementsBanner";
import SetSourcesVisibility from "components/createBetPage/Main/make-prediction/Sources/SetSourcesVisibility.tsx";

import SelectCategory from "./Main/make-prediction/SelectCategory";

export interface StepComponentRef {
  submit: () => void;
}

function getCreateActionLabel(
  txStage: CreateMarketTxStage,
  totalSteps: number,
): string | undefined {
  if (!txStage || totalSteps === 0) return undefined;

  if (txStage === "navi") {
    return `Approve NAVIT (1/${totalSteps})`;
  }
  if (txStage === "payment") {
    const step = totalSteps === 3 ? 2 : 1;
    return `Approve payment token (${step}/${totalSteps})`;
  }
  if (txStage === "create") {
    return `Create market (${totalSteps}/${totalSteps})`;
  }
  return undefined;
}

const MakePrediction = () => {
  const dispatch = useDispatch();

  const step = useAppSelector((state) => state.createBetReducer?.step);
  const { isRightNetwork } = useConnectWallet();
  const { isConnected } = useAccount();
  const { isMobile, isLg } = useResponsive();

  const [isButtonLoading, setIsButtonLoading] = useState(false);
  const [reviewReadiness, setReviewReadiness] = useState<CreateMarketReadinessState | null>(null);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  useEffect(() => {
    if (isRightNetwork && isConnected && step === 0) {
      dispatch(setStep(1));
    }
  }, [isRightNetwork, isConnected, step, dispatch]);

  const categoryId = useAppSelector((state) => state.createBetReducer.createBetForm?.categoryId);
  const currentStep = useAppSelector((state) => state.createBetReducer?.step);

  const isFooterFixed =
   currentStep === 0 || currentStep === 1 || (currentStep === 2 && categoryId.toLowerCase() !== "sports"); // TODO: find a better way to make footer fixed
  
  const totalSteps = 6;
  const stepRef = useRef<StepComponentRef>(null);
  const stepsWithForms = new Set([2, 3, 4, 5, 6]);

  const handleContinue = () => {
    if (stepsWithForms.has(currentStep)) {
      stepRef.current?.submit();
    }

    else if (currentStep < totalSteps) {
      dispatch(nextStep(null));
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      dispatch(previousStep(null));
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return <CreateBetConnectWallet />;
      case 1:
        return <SelectCategory />;
      case 2:
        return <EventInformationForm ref={stepRef} />;
      case 3:
        return <ConfigureBetOptionsForm ref={stepRef} />;
      case 4:
        return <SetRulesBetForm ref={stepRef} />;
      case 5:
        return <SetSourcesVisibility ref={stepRef} />;
      case 6:
        return (
          <BetReviewDetails
            ref={stepRef}
            onLoading={(bool) => setIsButtonLoading(bool)}
            onReadinessChange={setReviewReadiness}
          />
        );
      default:
        return <SelectCategory />;
    }
  };

  const progressPercentage = (Math.max(0, currentStep - 1) / (totalSteps - 1)) * 100;

  const continueDisabled =
    currentStep === totalSteps && (reviewReadiness === null || !reviewReadiness.canSubmit);

  const actionLabel = useMemo(() => {
    if (currentStep !== totalSteps || !reviewReadiness) return undefined;
    return getCreateActionLabel(
      reviewReadiness.txStage,
      reviewReadiness.txSteps.totalSteps,
    );
  }, [currentStep, reviewReadiness, totalSteps]);

  const showRequirementsBanner = isConnected && currentStep >= 1 && currentStep <= totalSteps;

  return (
    <div className="text-textDefault">
      <Head>
        <title>
          <Trans>Grotinz - Make Prediction</Trans>
        </title>
      </Head>

      {showRequirementsBanner ? (
        <div className="mx-auto max-w-2xl px-4 pt-8">
          <CreateMarketRequirementsBanner
            isReviewStep={currentStep === totalSteps}
            txSteps={reviewReadiness?.txSteps}
          />
        </div>
      ) : null}

      {renderCurrentStep()}

      <FooterWithProgress
        progress={progressPercentage}
        onBack={handleBack}
        onContinue={handleContinue}
        isFirstStep={currentStep === 1 || currentStep === 0 }
        isLastStep={currentStep === totalSteps}
        position={isFooterFixed && !isMobile && isLg ? 'fixed' : 'default'}
        isLoading={isButtonLoading}
        continueDisabled={continueDisabled}
        disabledReason={
          continueDisabled
            ? reviewReadiness?.blockReason ?? "Loading market requirements…"
            : null
        }
        actionLabel={actionLabel}
      />
    </div>
  );
};

export default MakePrediction;
