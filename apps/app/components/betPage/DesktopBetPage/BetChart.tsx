import React from 'react';
import { shallowEqual } from "react-redux";
import { Trans } from '@lingui/react/macro';
import { useAppSelector } from "redux/store";
import { getBetOptionPercentage } from "utils/helpers";

interface Stat {
  percentage: number;
  color: string;
}

const BetChart: React.FC = () => {
  const { vf, betData } = useAppSelector((state) => {
    const { virtualMarket, betData } = state.betPageReducer;
    return { vf: virtualMarket, betData };
  }, shallowEqual);

  if (!vf || !betData || betData.length === 0) {
    return (
      <div className="w-full max-w-2xl p-4">
        <div className="flex items-center justify-center h-40 relative">
          <p className="text-gray-500">
            <Trans>Loading stats...</Trans>
          </p>
        </div>
      </div>
    );
  }

  const statsData: Stat[] = betData.map((option: any) => {
    const percentageString = getBetOptionPercentage(option, vf, false);
    let color;

    if (option.color) {
      const colorName = option.color.toLowerCase();
      if (colorName === "green") {
        color = '#C0FFAF';
      } else if (colorName === "red") {
        color = '#FFBFCB';
      } else {
        color = option.color;
      }
    } else {
      color = '#E5E5E5';
    }
    return {
      percentage: parseFloat(percentageString) || 0,
      color: color,
    };
  });

  const maxHeight = 100;
  const gapPercentage = 2;
  const barCount = statsData.length;
  const barWidthPercentage = (100 - (barCount - 1) * gapPercentage) / barCount;

  return (
    <div className="w-full max-w-2xl mt-0">
      <div className="flex items-end h-32 relative">
        {statsData.map((stat, index) => {
          const leftOffset = index * (barWidthPercentage + gapPercentage);

          return (
            <div
              key={`bar-${index}`}
              className="absolute bottom-0 flex flex-col items-center"
              style={{
                left: `${leftOffset}%`,
                width: `${barWidthPercentage}%`,
              }}
            >
              <span
                className="text-sm text-black font-light mb-1"
                style={{
                  fontSize: barCount > 4 ? '0.75rem' : '0.875rem'
                }}
              >
                {stat.percentage}%
              </span>

              <div
                className="w-full"
                style={{
                  height: `${(stat.percentage / 100) * maxHeight}px`,
                  backgroundColor: stat.color,
                  minHeight: '2px',
                }}
              ></div>
            </div>
          );
        })}
      </div>

      <div className="w-full h-px bg-gray-300 mt-1"></div>
    </div>
  );
};

export default BetChart;
