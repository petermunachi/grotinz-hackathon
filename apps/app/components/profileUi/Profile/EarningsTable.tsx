import React from 'react';
import { FiExternalLink } from 'react-icons/fi';
import networkConfig from 'config/networkConfig';
import { CHAINS } from 'utils/chains';

import type { UserEarningEvent } from 'components/profileUi/ducks';

// Helper function to format currency
const formatCurrency = (value: string | number): string => {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '$0.000';
  
  const absNum = Math.abs(num);
  
  // If the value is greater than 0 but less than 0.001, show as <$0.001
  if (absNum > 0 && absNum < 0.001) {
    return num < 0 ? '-<$0.001' : '<$0.001';
  }
  
  const formatted = absNum.toLocaleString(undefined, {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });
  return num < 0 ? `-$${formatted}` : `$${formatted}`;
};

// Helper function to format date
const formatDate = (timestamp: string | number): string => {
  const date = new Date(typeof timestamp === 'string' ? parseInt(timestamp) * 1000 : timestamp * 1000);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// Helper function to format time with AM/PM
const formatTime = (timestamp: string | number): string => {
  const date = new Date(typeof timestamp === 'string' ? parseInt(timestamp) * 1000 : timestamp * 1000);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
};

// Base event interface
interface BaseEarningEvent {
  amount: string;
  timestamp: string;
  txHash: string;
  category: string;
}

// Referral earning event (has referee and virtualMarket)
export interface ReferralEarningEvent extends BaseEarningEvent {
  role?: string;
  virtualMarket?: { intId: string | number } | null;
  referee?: { id: string } | null;
  isExpired?: boolean;
  expiryDeadline?: number | null;
  hasClaimed?: boolean;
  isExpiringSoon?: boolean;
  canClaim?: boolean;
}

// Union type for all earning events
export type EarningEvent = ReferralEarningEvent | UserEarningEvent;

interface EarningsTableProps {
  events: EarningEvent[];
  isMobile?: boolean;
}

export const EarningsTable: React.FC<EarningsTableProps> = ({ events, isMobile = false }) => {
  const formatHash = (hash: string) => {
    if (!hash) return '';
    return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
  };
  const getReferralStatusTags = (event: ReferralEarningEvent) => {
    const tags: Array<{ key: string; label: string; className: string }> = [];
    if (event.hasClaimed) {
      tags.push({ key: 'claimed', label: '(claimed)', className: 'text-textMuted' });
    }
    if (event.isExpired) {
      tags.push({ key: 'expired', label: '(expired)', className: 'text-red' });
    }
    if (!event.hasClaimed && !event.isExpired && event.isExpiringSoon) {
      tags.push({ key: 'expiring', label: '(expiring soon)', className: 'text-orangeAccent italic' });
    }
    return tags;
  };

  // Type guard to check if event has referral-specific fields
  const isReferralEvent = (event: EarningEvent): event is ReferralEarningEvent => {
    return 'referee' in event;
  };

  // Check if any event has referral data to determine if we should show the Referral column
  const hasReferralData = events.some((event) => isReferralEvent(event) && event.referee?.id);

  const shouldEnableScroll = events.length > 10;
  const desktopRowsWrapperClass = `divide-y divide-stateSoft/10 ${shouldEnableScroll ? 'max-h-[520px] overflow-y-auto' : ''}`;

  if (events.length === 0) {
    return (
      <p className={`mt-4 ${isMobile ? 'text-xs' : 'text-sm'} min-h-[200px] text-center py-8 text-textMuted`}>
        No earnings data available
      </p>
    );
  }

  if (isMobile) {
    return (
      <div className="mt-4 text-xs">
        <div className="space-y-3">
          {events.map((event, idx) => {
            const rawAmount = parseFloat(event.amount);
            const normalizedAmount = Number.isFinite(rawAmount) ? rawAmount : 0;
            const isExpired = isReferralEvent(event) && event.isExpired;
            const displayAmount = isExpired ? -Math.abs(normalizedAmount) : normalizedAmount;
            const isPositive = displayAmount >= 0;
            const referralStatusTags = isReferralEvent(event) ? getReferralStatusTags(event) : [];
            return (
              <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="text-textMuted">{formatDate(event.timestamp)}</span>
                    <span className="text-[10px] text-textMuted/80">{formatTime(event.timestamp)}</span>
                  </div>
                  <div className="text-right">
                    <span className={`block font-medium ${isPositive ? 'text-green' : 'text-red'}`}>
                      {formatCurrency(displayAmount)}
                    </span>
                    {referralStatusTags.length > 0 && (
                      <div className="mt-0.5 space-y-0.5">
                        {referralStatusTags.map((tag) => (
                          <span key={tag.key} className={`block text-[10px] ${tag.className}`}>
                            {tag.label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-textMuted">{event.category}</span>
                </div>
                {isReferralEvent(event) && event.referee?.id && (
                  <div className="flex items-center justify-between">
                    <span className="text-textMuted">Referral:</span>
                    <a
                      href={`${CHAINS[networkConfig.networkId].blockExplorerUrls}/address/${event.referee.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-coolBlue text-[10px] underline"
                    >
                      {formatHash(event.referee.id)}
                    </a>
                  </div>
                )}
                <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                  <a
                    href={`${CHAINS[networkConfig.networkId].blockExplorerUrls}/tx/${event.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-coolBlue text-[10px] underline"
                  >
                    {formatHash(event.txHash)}
                  </a>
                  {isReferralEvent(event) && event.virtualMarket?.intId && (
                    <a
                      href={`/m/${event.virtualMarket.intId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-md border border-stateSoft/10 bg-white p-1.5 text-textDefault hover:bg-bgMuted"
                    >
                      <FiExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 text-sm">
      {/* Header bar similar to PredictionListHeader */}
      <div className="flex items-center bg-stateSoft/5 px-4 py-2 text-xs font-medium text-textMuted uppercase rounded-tl-md rounded-tr-md">
        <div className="flex-[1.4]">Date</div>
        <div className="flex-[1.1]">Amount</div>
        <div className="flex-[1]">Type</div>
        {hasReferralData && <div className="flex-[1.2]">Referral</div>}
        <div className="flex-[1.4]">Tx Hash</div>
        <div className="w-10 text-right" />
      </div>

      {/* Rows similar to PredictionListItem */}
      <div className={desktopRowsWrapperClass}>
        {events.map((event, idx) => {
          const rawAmount = parseFloat(event.amount);
          const normalizedAmount = Number.isFinite(rawAmount) ? rawAmount : 0;
          const isExpired = isReferralEvent(event) && event.isExpired;
          const displayAmount = isExpired ? -Math.abs(normalizedAmount) : normalizedAmount;
          const isPositive = displayAmount >= 0;
          const referralStatusTags = isReferralEvent(event) ? getReferralStatusTags(event) : [];
          return (
            <div key={idx} className="flex items-center bg-white px-4 py-3 text-textDefault">
              <div className="flex-[1.4] whitespace-nowrap">
                <div className="flex flex-col">
                  <span>{formatDate(event.timestamp)}</span>
                  <span className="text-[11px] text-textMuted/80">{formatTime(event.timestamp)}</span>
                </div>
              </div>
              <div className="flex-[1.1] whitespace-nowrap">
                <span className={`block font-medium ${isPositive ? 'text-green' : 'text-red'}`}>
                  {formatCurrency(displayAmount)}
                </span>
                {referralStatusTags.length > 0 &&
                  referralStatusTags.map((tag) => (
                    <span key={tag.key} className={`block text-[11px] font-normal ${tag.className}`}>
                      {tag.label}
                    </span>
                  ))}
              </div>
              <div className="flex-[1] whitespace-nowrap">{event.category}</div>
              {hasReferralData && (
                <div className="flex-[1.2] text-coolBlue whitespace-nowrap">
                  {isReferralEvent(event) && event.referee?.id ? (
                    <a
                      href={`${CHAINS[networkConfig.networkId].blockExplorerUrls}/address/${event.referee.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {formatHash(event.referee.id)}
                    </a>
                  ) : (
                    <span className="text-textMuted">-</span>
                  )}
                </div>
              )}
              <div className="flex-[1.4] text-coolBlue whitespace-nowrap">
                <a
                  href={`${CHAINS[networkConfig.networkId].blockExplorerUrls}/tx/${event.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  {formatHash(event.txHash)}
                </a>
              </div>
              <div className="w-10 text-right">
                {event.virtualMarket?.intId ? (
                  <a
                    href={`/m/${event.virtualMarket.intId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-md border border-stateSoft/10 bg-white p-2 text-textDefault hover:bg-bgMuted"
                  >
                    <FiExternalLink size={14} />
                  </a>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

