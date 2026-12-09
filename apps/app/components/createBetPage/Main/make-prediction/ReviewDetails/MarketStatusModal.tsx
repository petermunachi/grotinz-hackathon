import React, { useEffect, useState } from 'react';
import { Trans } from '@lingui/react/macro';
import Image from 'next/image';

import NewMarketBetReminder from './NewMarketBetReminder';

interface MarketStatusModalProps {
  isOpen: boolean;
  isLoading: boolean;
  onViewMarket: () => void;
  tResultSetMin?: number | null;
  reminderDescription?: string;
  reminderIntId?: string;
  lockedNaviAmountLabel?: string | null;
}

const MarketStatusModal: React.FC<MarketStatusModalProps> = ({
  isOpen,
  isLoading,
  onViewMarket,
  tResultSetMin,
  reminderDescription = '',
  reminderIntId = '',
  lockedNaviAmountLabel = null,
}) => {
  const [showReminder, setShowReminder] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setShowReminder(false);
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50 transition-opacity"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-md transform flex-col items-center rounded-2xl bg-white p-8 text-center shadow-xl transition-all"
      >
        {isLoading ? (
          <>
            <div className="relative h-12 w-12">
              <div className="absolute h-full w-full border-[10px] border-[#EFEFEF]"></div>
              <div className="absolute h-[10px] w-[10px] bg-badgeBlueStrong animate-border-spin"></div>
            </div>
            <p className="mt-4 text-lg">
              <Trans>Creating market…</Trans>
            </p>
          </>
        ) : !showReminder ? (
          <>
            <div className="mx-auto h-20 w-20">
              <Image
                src="/imgs/market-check-icon.png"
                alt="Market Created"
                width={80}
                height={80}
                priority
              />
            </div>

            <h3 className="mt-6 text-xl font-medium">
              <Trans>Market created successfully</Trans>
            </h3>
            <p className="mt-2 mb-4 text-center text-textMuted">
              <Trans>
                Participants can now view and join this bet. You can track activity and manage it
                from your profile dashboard.
              </Trans>
            </p>
            {lockedNaviAmountLabel ? (
              <p className="mb-4 text-center text-sm text-textMuted">
                <Trans>{lockedNaviAmountLabel} NAVIT is now locked until this market resolves.</Trans>
              </p>
            ) : null}

            <button
              type="button"
              onClick={() => setShowReminder(true)}
              className="font-medium text-base text-white rounded-full bg-badgeBlueAccent border border-stateSoft/15 shadow-sm backdrop-blur-sm px-6 py-2"
            >
              <Trans>Continue</Trans>
            </button>
          </>
        ) : (
          <>
            <div className="mx-auto h-20 w-20">
              <Image
                src="/imgs/bell-icon.png"
                alt="Set reminder"
                width={80}
                height={80}
                priority
              />
            </div>

            <h3 className="mt-6 text-xl whitespace-nowrap font-semibold">
              <Trans>Set a reminder to resolve your market</Trans>
            </h3>
            <p className="mt-3 text-center text-textMuted text-base max-w-sm">
              <Trans>
                You&apos;ll only earn your host payout if you set the result{' '}
                <span className="text-[#E35706] font-semibold">within 5 hours of result time.</span>
              </Trans>
            </p>

            <div className="mt-6 flex w-full max-w-xs flex-row gap-3">
              <div className="w-full">
                <NewMarketBetReminder
                  tResultSetMin={tResultSetMin}
                  description={reminderDescription}
                  intId={reminderIntId}
                />
              </div>

              <button
                type="button"
                onClick={onViewMarket}
                className="w-full font-semibold text-base rounded-full bg-transparent border border-stateSoft/15 shadow-sm backdrop-blur-sm px-4 py-2"
              >
                <Trans>I have done this</Trans>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MarketStatusModal;
