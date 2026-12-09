import React from 'react';
import { HiArrowTurnUpRight, HiOutlineArrowTurnUpLeft } from "react-icons/hi2";

interface FooterWithProgressProps {
  /**
   * The progress of the bar, from 0 to 100.
   */
  progress: number;
  /**
   * A function to execute when the "Back" button is clicked.
   */
  onBack: () => void;
  /**
   * A function to execute when the "Continue" button is clicked.
   */
  onContinue: () => void;
  /**
   * Set to true if this is the first step. Hides the "Back" button.
   * @default false
   */
  isFirstStep?: boolean;
  /**
   * Set to true if this is the last step. Changes "Continue" to "Finish".
   * @default false
   */
  isLastStep?: boolean;
  isLoading?: boolean;
  continueDisabled?: boolean;
  disabledReason?: string | null;
  actionLabel?: string;
  /**
   * Determines the footer's position.
   * 'default': Stays at the bottom of the content.
   * 'fixed': Sticks to the bottom of the viewport.
   * @default 'default'
   */
  position?: 'default' | 'fixed';
}

const FooterWithProgress: React.FC<FooterWithProgressProps> = ({
  progress,
  onBack,
  onContinue,
  isFirstStep = false,
  isLastStep = false,
  isLoading = false,
  continueDisabled = false,
  disabledReason = null,
  actionLabel,
  position = 'default',
}) => {
  const baseClasses = "w-full py-6 z-10";

  const positionClasses =
    position === 'fixed' || isFirstStep
      ? "fixed bottom-0 left-0 right-0"
      : "bg-transparent";

  const buttonLabel = actionLabel ?? (isLastStep ? "Create Market" : "Continue");
  const isButtonDisabled = isLoading || continueDisabled;

  return (
    <footer className={`${baseClasses} ${positionClasses}`}>
      <div className="mx-auto max-w-1440 px-4">
        <div className="mb-5 h-1.5 w-full rounded-full bg-stateSoft/10">
          <div
            className="h-1.5 rounded-full bg-[#18181B] transition-all duration-300 ease-in-out"
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          ></div>
        </div>

        <div className="flex items-center justify-between">
          <div className="w-28 text-left">
            {!isFirstStep && (
              <button
                onClick={onBack}
                type="button"
                className="flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-gray-700 transition-all duration-300 ease-in-out hover:bg-gray-100 hover:text-black focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                aria-label="Go back to the previous step"
              >
                <HiOutlineArrowTurnUpLeft className="h-4 w-4" />
                Back
              </button>
            )}
          </div>

          {!isFirstStep && (
            <div className="flex flex-col items-end gap-1">
              <button
                onClick={onContinue}
                type="button"
                disabled={isButtonDisabled}
                className={`inline-flex items-center justify-center gap-2 rounded-full bg-badgeBlueAccent px-5 py-2.5 text-sm font-medium text-white transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:bg-badgeBlueAccent/90 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-badgeBlueAccent focus:ring-offset-2 ${
                  isButtonDisabled ? 'cursor-not-allowed opacity-70' : ''
                }`}
                aria-label={isLastStep ? "Finish and review" : "Continue to the next step"}
              >
                {buttonLabel}
                {isLoading ? (
                  <svg
                    className="h-5 w-5 animate-spin text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                ) : (
                  <>
                    <HiArrowTurnUpRight className="h-4 w-4" />
                  </>
                )}
              </button>
              {isLastStep && continueDisabled && disabledReason ? (
                <p className="max-w-xs text-right text-xs text-red-600">{disabledReason}</p>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
};

export default FooterWithProgress;
