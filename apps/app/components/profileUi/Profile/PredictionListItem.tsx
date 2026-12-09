import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { BetStateEnum } from 'utils/betState';
import { BetStatusEnum, PlacedBetStatusEnum } from 'utils/types.type';

import { MarketProps } from './MarketDisplay';

const ExternalLinkIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
  </svg>
);

export const PredictionListHeader: React.FC<{ isOwnedMarkets: boolean }> = ({ isOwnedMarkets = false }) => (
  <div className="flex items-center bg-stateSoft/5 px-4 py-2 text-xs font-medium text-textMuted uppercase rounded-tl-md rounded-tr-md">
    <div className="flex-1">Title</div>
    <div className="w-28 text-center">Status</div>
    {isOwnedMarkets ? (
      <>
        <div className="w-24 text-center">Boost</div>
        <div className="w-28 text-center">Participants</div>
        <div className="w-28 text-center">Pool size</div>
        <div className="w-28 text-center">Date Created</div>
      </>
    ): (
      <>
        <div className="w-24 text-center">Option</div>
        <div className="w-24 text-center">Stake</div>
        <div className="w-24 text-center whitespace-nowrap hidden">Payout</div>
      </>
    )}
    
    <div className="w-12 text-right"></div>
  </div>
);

const PredictionListItem: React.FC<MarketProps> = ({
  title,
  category,
  option,
  stake,
  paymentToken,
  boost,
  potentialPayout,
  isOwnedMarkets,
  participants,
  poolSize,
  dateCreated,
  opponents,
  creationTimestamp,
  betStatus,
  placedOutcome,
  intId,
  amountCommitted,
  claimedBalance,
  uiState,
}) => {
  const router = useRouter();
  // status icon handled via betStatus
  const created = creationTimestamp ? new Date(creationTimestamp) : undefined;
  const isToday = created ? new Date().toDateString() === created.toDateString() : false;
  const timeStr = created ? created.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true }) : undefined;
  const dateStr = created ? created.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : dateCreated;

  const renderStatusBadge = (status?: BetStatusEnum) => {
    if (!status) return null;
    const map: Record<BetStatusEnum, { label: string; bg: string; text: string; dot?: string }> = {
      [BetStatusEnum.LIVE]: { label: 'Live', bg: 'bg-badgeBlue/10', text: 'text-badgeBlueStrong', dot: 'bg-badgeBlueAccent' },
      [BetStatusEnum.AWAITING_RESULT]: { label: 'Awaiting Result', bg: 'bg-orange/10', text: 'text-yellow-700', dot: 'bg-yellow-500' },
      [BetStatusEnum.CHALLENGE_PERIOD]: { label: 'Challenge', bg: 'bg-stateRed/30', text: 'text-stateRed', dot: 'bg-stateRed' },
      [BetStatusEnum.CANCELLED]: { label: 'Cancelled', bg: 'bg-red/10', text: 'text-red' },
      [BetStatusEnum.RESOLVED]: { label: 'Concluded', bg: 'bg-[#66DC7E1A]', text: 'text-[#33803F]' },
      [BetStatusEnum.UNRESOLVED]: { label: 'Unresolved', bg: 'bg-stateSoft/10', text: 'text-textSubtle' },
    };
    const s = map[status] ?? { label: String(status), bg: 'bg-stateSoft/10', text: 'text-textSubtle', dot: 'bg-stateSoft/50' };
    return (
      <div className={`flex-shrink-0 flex items-center px-2 py-1 rounded-md ${s.bg}`}>
        {s.dot ? (
          <span className={`inline-block h-2 w-2 rounded-full mr-1.5 ${s.dot}`}></span>
        ) : null}
        <span className={`text-xs font-medium ${s.text}`}>{s.label}</span>
      </div>
    );
  };

  return (
    <div 
      className="flex items-center bg-white p-4 rounded-xl border border-gray-200 text-sm text-gray-800 hover:bg-stateSoft/5 hover:cursor-pointer"
      onClick={() => router.push(`/m/${intId}`)}
    >
      <div className="flex items-center flex-1">
        <div className="relative h-10 w-16">
          {opponents && opponents.slice(0,2).map((img, i) => (
            <div
              key={i}
              className={`absolute top-0 ${ i === 0 ? 'left-0 z-10' : 'left-6 z-20' } h-10 w-10 rounded-full overflow-hidden ring-2 ring-white/95 bg-black`}
            >
              <Image src={img || "/imgs/test-logo.png"} alt={`opponent-${i}`} width={40} height={40} className="h-full w-full object-cover rounded-full" />
            </div>
          ))}
        </div>
        <div className="ml-3">
          <div className="text-sm">{title}</div>
          <div className="text-gray-500 text-xs">{category}</div>
        </div>
      </div>

      <div className="w-28 flex justify-center">
        {placedOutcome === PlacedBetStatusEnum.WON || placedOutcome === PlacedBetStatusEnum.LOST ? (
          <div className={`flex-shrink-0 flex items-center px-2 py-1 rounded-md ${placedOutcome === PlacedBetStatusEnum.WON ? 'bg-[#66DC7E1A] text-[#33803F]' : 'bg-[#F38F361A] text-[#A73B0C]'}`}>
            <span className="text-xs font-medium text-deepGray">{placedOutcome === PlacedBetStatusEnum.WON ? 'Won' : 'Lost'}</span>
          </div>
        ) : (
          renderStatusBadge(betStatus)
        )}
      </div>

      {isOwnedMarkets ? (
        <>
          <div className="w-24 text-center">{boost ? `${boost}x` : '1x'}</div>
          <div className="w-28 text-center">{participants}</div>
          <div className="w-28 text-center"><span className="font-semibold">{poolSize}</span> {paymentToken}</div>
          <div className="w-28 text-center">
            <div>{isToday ? 'Today' : dateStr}</div>
            {timeStr ? <div className="text-gray-500 text-xs mt-0.5">{timeStr}</div> : null}
          </div>
        </>
      ) : (
        <>
          <div className="w-24 text-center">{option}</div>
          <div className="w-24 text-center">${stake}</div>
          <div className="w-24 text-center hidden">
            <div>{potentialPayout}</div>
            {(() => {
              // For won/lost markets, show claimed/unclaimed status
              if (placedOutcome === PlacedBetStatusEnum.WON || placedOutcome === PlacedBetStatusEnum.LOST) {
                const amountCommittedNum = amountCommitted || 0;
                const claimedBalanceNum = claimedBalance || 0;
                
                if (amountCommittedNum > 0 && claimedBalanceNum === 0) {
                  // Check if market is claimable and user hasn't lost
                  if (uiState === BetStateEnum.Claimable && placedOutcome !== PlacedBetStatusEnum.LOST) {
                    return <div className="text-xs text-gray-500 italic">(unclaimed)</div>;
                  }
                } else if (amountCommittedNum === 0 && claimedBalanceNum > 0) {
                  return <div className="text-xs text-gray-500 italic">(claimed)</div>;
                }
              }
              // For live or awaiting result markets, show (potential)
              if (betStatus === BetStatusEnum.LIVE || betStatus === BetStatusEnum.AWAITING_RESULT) {
                return <div className="text-xs text-gray-500 italic">(potential)</div>;
              }
              return null;
            })()}
          </div>
        </>
      )}

      {/* Date Created */}
      {/* <div className="w-32 text-center">
        <div>{option}</div>
        <div className="text-gray-500">{option}</div>
      </div> */}

      {/* External Link Icon */}
      <a className="w-12 flex justify-end text-gray-400 hover:text-gray-600">
        <ExternalLinkIcon />
      </a>
    </div>
  );
};

export default PredictionListItem;