import React, { useState } from 'react';
import { IoIosInformationCircleOutline } from 'react-icons/io';

type InfoTooltipProps = {
  message: string;
  className?: string;
};

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ message, className = '' }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className={`relative flex items-center ${className}`}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <IoIosInformationCircleOutline size={20} className="text-iconMuted cursor-pointer" />
      {showTooltip && (
        <div className="absolute z-50 px-3 py-2 text-sm font-medium text-white bg-bgCard rounded-lg shadow-sm
                        bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs transition-opacity duration-300 opacity-100">
          {message}
          <div className="absolute left-1/2 -translate-x-1/2 h-0 w-0 border-x-8 border-x-transparent border-t-8 border-bgCard -bottom-2"></div>
        </div>
      )}
    </div>
  );
};