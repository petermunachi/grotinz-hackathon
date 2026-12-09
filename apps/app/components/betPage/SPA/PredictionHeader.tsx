import React, { useEffect, useMemo, useState } from 'react';
import { IoChevronBackOutline } from 'react-icons/io5';
import { shallowEqual } from 'react-redux';
import { Trans } from '@lingui/react/macro';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useAppSelector } from 'redux/store';
import { OPPONENT_IMAGE_FALLBACK, resolveOpponentImageSrc } from 'utils/opponentImage';

import TimeInSelectedTimeZone from 'components/shared/TimeInSelectedTimeZone';

const useCountdown = (targetTimestamp: number | null) => {
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  useEffect(() => {
    if (!targetTimestamp) return;

    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetTimestamp]);

  return useMemo(() => {
    if (!targetTimestamp) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
    }

    // Convert Unix timestamp to milliseconds if needed
    const deadline = targetTimestamp > 9999999999 ? targetTimestamp : targetTimestamp * 1000;
    const difference = deadline - currentTime;

    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((difference % (1000 * 60)) / 1000),
      isExpired: false
    };
  }, [targetTimestamp, currentTime]);
};

const PredictionHeader = () => {
  const router = useRouter();
  const { title, description, tClose, opponents } = useAppSelector((state) => {
    const { virtualMarket } = state.betPageReducer;
    return {
      title: virtualMarket?.title,
      description: virtualMarket?.description,
      tClose: virtualMarket?.tClose,
      opponents: virtualMarket?.opponents,
    };
  }, shallowEqual);

  const timeLeft = useCountdown(tClose ? Number(tClose) : null);

  const formatTimeUnit = (value: number) => value.toString().padStart(2, '0');

  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  return (
    <div className="bg-transparent">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <button
            type="button"
            className={`
              absolute -left-6 top-4
              flex items-center justify-center
              w-9 h-9 rounded-full
              transition-all duration-200
              bg-white text-[#1E1E1E] hover:bg-gray-300
            `}
            onClick={handleBack}
          >
            <IoChevronBackOutline size={20} className="mx-auto" />
          </button>
          <div className="flex items-start space-x-3 my-2 px-3">
            {opponents && opponents.length > 0 && (
              <div
                className={`relative h-10 mt-1 ${
                  opponents.length > 1 ? 'w-16' : 'w-10'
                }`}
              >
                {opponents.slice(0, 2).map((opponent: any, i: number) => (
                  <div
                    key={i}
                    className={`absolute top-0 ${
                      i === 0 ? 'left-0 z-10' : 'left-6 z-20'
                    } h-10 w-10 rounded-full overflow-hidden ring-2 ring-white/95 bg-black`}
                  >
                    <Image
                      src={resolveOpponentImageSrc(opponent.image, opponent.title, i)}
                      alt={`opponent-${i}`}
                      width={40}
                      height={40}
                      className="h-full w-full object-cover rounded-full"
                      onError={(e) => {
                        e.currentTarget.src = OPPONENT_IMAGE_FALLBACK;
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
            <div>
              <p className="text-sm text-gray-500 mb-1">{title}</p>
              <h1 className="text-2xl font-medium text-gray-900 leading-tight">
                {description}
              </h1>
            </div>
          </div>
        </div>

        <div className="text-right flex flex-row gap-2 rounded-2xl bg-white p-2">
          <div className="text-start p-3">
            <p className="text-sm mb-1 font-medium">
              <Trans>Bet by</Trans>
            </p>
            <p className="text-sm mb-2">
              {tClose && (
                <>
                  <TimeInSelectedTimeZone time={tClose} format="DD MMM YYYY" className="font-light" /> {" "}
                  <TimeInSelectedTimeZone time={tClose} format="hh:mm A" className="font-light" />
                </>
              )}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center p-3">
            {timeLeft.isExpired ? (
              <div className="text-center">
                <p className="text-lg font-semibold text-red-600">
                  <Trans>Expired</Trans>
                </p>
              </div>
            ) : (
              <>
                <div className="flex space-x-6 mb-1">
                  <span className="text-lg font-semibold text-gray-900 min-w-[28px] text-center">
                    {formatTimeUnit(timeLeft.days)}
                  </span>
                  <span className="text-lg font-semibold text-gray-900 min-w-[28px] text-center">
                    {formatTimeUnit(timeLeft.hours)}
                  </span>
                  <span className="text-lg font-semibold text-gray-900 min-w-[28px] text-center">
                    {formatTimeUnit(timeLeft.minutes)}
                  </span>
                  <span className="text-lg font-semibold text-gray-900 min-w-[28px] text-center">
                    {formatTimeUnit(timeLeft.seconds)}
                  </span>
                </div>

                <div className="flex space-x-6 text-xs text-black">
                  <span className="min-w-[28px] text-center">
                    <Trans>Days</Trans>
                  </span>
                  <span className="min-w-[28px] text-center">
                    <Trans>Hours</Trans>
                  </span>
                  <span className="min-w-[28px] text-center">
                    <Trans>Min</Trans>
                  </span>
                  <span className="min-w-[28px] text-center">
                    <Trans>Sec</Trans>
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionHeader;
