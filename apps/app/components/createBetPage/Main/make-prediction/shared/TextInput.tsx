import React from 'react';

type TextInputProps = {
  id: string;
  label: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  className?: string;
  tooltip?: React.ReactNode;
  hasPercentage?: boolean;
  max?: number;
  allowDecimals?: boolean;
  isText?: boolean;
  endIcon?: React.ReactNode;
  onEndIconClick?: () => void;
  isValidation?: boolean;
};

export const TextInput: React.FC<TextInputProps> = ({
  id,
  label,
  value,
  onChange,
  onBlur,
  disabled = false,
  className = '',
  tooltip,
  hasPercentage = false,
  max,
  allowDecimals = true,
  isText = true,
  endIcon,
  onEndIconClick,
  isValidation = false,
}) => {
  const displayValue = hasPercentage && value !== '' && value != null
    ? `${value}%`
    : value;

  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isText && !hasPercentage) {
      onChange(e);
      return;
    }
    const incomingValue = e.target.value;
    let processedValue = hasPercentage ? incomingValue.replace(/%/g, '') : incomingValue;

    const regex = allowDecimals ? /^[0-9]*\.?[0-9]*$/ : /^[0-9]*$/;
    if (!regex.test(processedValue)) {
      return;
    }

    if (processedValue.startsWith('-')) {
      return;
    }
    
    if (processedValue === '' || processedValue === '.') {
        const syntheticEvent = {
            ...e,
            target: {
              ...e.target,
              value: processedValue,
            },
          };
      onChange(syntheticEvent as React.ChangeEvent<HTMLInputElement>);
      return;
    }

    const numericValue = Number(processedValue);

    if (isNaN(numericValue)) {
      return;
    }

    if (max !== undefined && numericValue > max) {
      processedValue = String(max);
    }

    if (allowDecimals) {
      const parts = processedValue.split('.');
      if (parts.length === 2) {
        parts[1] = parts[1].slice(0, 2);
        processedValue = parts.join('.');
      }
    }

    if (hasPercentage && incomingValue.length > 0 && processedValue === String(value)) {
      processedValue = processedValue.slice(0, -1);
    }

    const syntheticEvent = {
      ...e,
      target: {
        ...e.target,
        value: processedValue,
      },
    };

    onChange(syntheticEvent as React.ChangeEvent<HTMLInputElement>);
  };

  return (
    <div className={`relative ${className}`}>
      <input
        id={id}
        type="text"
        value={displayValue}
        onChange={handleOnChange}
        onBlur={onBlur}
        disabled={disabled}
        className="peer w-full p-4 pt-6 bg-bgMuted rounded-xl outline-none text-base
                  border border-transparent transition
                  focus:border-badgeBlueAccent
                  focus:ring-4 focus:ring-[#65A0FD66]
                  focus:ring-offset-1 focus:ring-offset-white
                  disabled:opacity-60 disabled:cursor-not-allowed"
        placeholder=" " // DO NOT REMOVE
      />
      <label
        htmlFor={id}
        className="absolute flex items-center gap-1 text-base text-textMuted duration-300 transform
                   -translate-y-4 scale-75 top-5 z-5 origin-[0] left-4
                   peer-placeholder-shown:scale-100
                   peer-placeholder-shown:translate-y-0
                   peer-focus:scale-75
                   peer-focus:-translate-y-4"
      >
        {label}
        {tooltip && tooltip}
      </label>
      {endIcon && (
      <button className={`absolute right-3 top-1/2 transform -translate-y-1/2 z-10 rounded-md border p-1 ${isValidation ? 'border-none bg-transparent' : 'border-stateSoft/20 bg-white'}`} onClick={onEndIconClick}>
          {endIcon}
        </button>
      )}
    </div>
  );
};
