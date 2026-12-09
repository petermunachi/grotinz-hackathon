import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { BetStateEnum } from 'utils/betState';
import { BetStatusEnum, PlacedBetStatusEnum } from 'utils/types.type';

import { MarketProps } from './MarketDisplay';

const PredictionCard: React.FC<MarketProps> = ({
  title,
  option,
  boost,
  potentialPayout,
  isOwnedMarkets,
  participants,
  category,
  poolSize,
  opponents,
  intId,
  amountCommitted,
  claimedBalance,
  uiState,
  placedOutcome,
  betStatus,
  stake,
  // paymentToken,
}) => {
  const router = useRouter();
  const isLive = true;

  const handleClick = () => {
    if (intId) {
      router.push(`/m/${intId}`);
    }
  };

  return (
    <div 
      className="w-full p-2 bg-stateSoft/5 rounded-xl overflow-hidden hover:cursor-pointer hover:bg-stateSoft/10 transition-colors"
      onClick={handleClick}
    >
      <div className="flex items-center bg-white rounded-2xl p-4 border-b border-gray-100">
        <div className="relative flex-shrink-0 h-8 w-12">
          {opponents && opponents.length > 0 ? (
            opponents.slice(0, 2).map((img, i) => (
              <div
                key={i}
                className={`absolute top-0 ${i === 0 ? 'left-0 z-10' : 'left-4 z-20'} h-8 w-8 rounded-full overflow-hidden ring-2 ring-white/95 bg-black`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleClick();
                }}
              >
                <Image 
                  src={img || "/imgs/test-logo.png"}
                  alt={`opponent-${i}`}
                  width={32}
                  height={32}
                  className="h-full w-full object-cover rounded-full"
                />
              </div>
            ))
          ) : (
            <div className="bg-black rounded-full">
              <Image 
                src="/imgs/test-logo.png"
                alt="Logo"
                width={32}
                height={32}
              />
            </div>
          )}
        </div>
        <div className="ml-3 flex-grow">
          <p className="text-gray-900 text-base font-medium leading-tight">{title}</p>
        </div>
        {isLive && (
          <div className="flex-shrink-0 flex items-center px-2 py-1 bg-badgeBlue/10 rounded-md">
            <span className="h-2 w-2 bg-badgeBlueAccent rounded-full mr-1.5"></span>
            <span className="text-badgeBlueStrong text-xs font-medium">Live</span>
          </div>
        )}
      </div>

      {isOwnedMarkets ? (
        <div className="flex items-center px-2 py-2 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <Image 
            src="/imgs/people_alt.png"
            alt="Logo"
            width={16}
            height={16}
          />
          <span>{participants}</span>
        </div>
        <div className="flex items-center gap-2 ml-4">
          <Image 
            src="/imgs/category.png"
            alt="Logo"
            width={16}
            height={16}
          />
          <span>{category}</span>
        </div>
        <div className="ml-auto font-semibold text-gray-900">
          {poolSize}
        </div>
      </div>
      ): (
        <div className="flex items-center px-2 py-2 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <Image 
            src="/imgs/offline_bolt.png"
            alt="Logo"
            width={16}
            height={16}
          />
          <span>{boost}x</span>
        </div>
        <div className="flex items-center gap-2 ml-4">
          <Image 
            src="/imgs/lock-icon.png"
            alt="Logo"
            width={16}
            height={16}
          />
          <span>{option}</span>
        </div>
        <div className="ml-auto font-semibold text-gray-900">
          {!isOwnedMarkets && stake !== undefined ? (
            <div>${stake}</div>
          ) : (
            <>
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
            </>
          )}
        </div>
      </div>
      )}
    </div>
  );
};

export default PredictionCard;