import React from 'react';

// Define the shape of a single stat item
interface StatItem {
  title: string;
  value: string | number;
  button?: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
  };
}

interface StatsDisplayProps {
  stats: StatItem[];
  isMuted?: boolean;
  isMobile?: boolean;
}

const StatsDisplay: React.FC<StatsDisplayProps> = ({ stats, isMuted = false, isMobile = false }) => {
  if (!stats || stats.length === 0) {
    return null;
  }

  const getBorderRadiusClass = (index: number, total: number): string => {
    if (total === 1) {
      return 'rounded-xl';
    }
    if (index === 0) {
      return 'rounded-l-xl';
    }
    if (index === total - 1) {
      return 'rounded-r-xl';
    }
    return 'rounded-none';
  };

  return (
    <div
      className={`
        flex w-full
        ${isMobile ? 'flex-col gap-2' : 'flex-row gap-1'}
      `}
    >
      {stats.map((stat, index) => (
        <div
          key={index}
          className={`
            ${isMobile ? 'w-full p-3' : 'flex-1 p-4'}
            ${isMuted ? 'bg-bgMuted' : 'border bg-transparent'} border-stateSoft/10
            ${isMobile ? 'rounded-xl' : getBorderRadiusClass(index, stats.length)}
          `}
        >
          <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-textMuted ${isMobile ? 'mb-0.5' : 'mb-1'} ${isMobile ? 'truncate' : 'whitespace-nowrap'}`}>
            {stat.title}
          </p>
          <div className={`flex items-center ${isMobile ? 'flex-col gap-2' : 'justify-between gap-2'}`}>
          <p className={`${isMobile ? 'text-sm' : 'text-lg'} font-medium text-textDefault ${isMobile ? 'truncate' : ''}`}>
            {stat.value}
          </p>
            {stat.button && (
              <button
                onClick={stat.button.onClick}
                disabled={stat.button.disabled}
                className={`rounded-md ${stat.button.disabled ? 'bg-gray-400 cursor-not-allowed' : 'bg-badgeBlueAccent hover:bg-badgeBlueAccent/90'} text-white ${isMobile ? 'w-full px-3 py-1.5' : 'px-3 py-1.5'} text-xs font-medium transition-colors whitespace-nowrap`}
              >
                {stat.button.label}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsDisplay;