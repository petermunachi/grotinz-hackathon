import React from 'react';

type OptionInputProps = {
  id: string;
  optionNumber: number;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
};

export const OptionInput: React.FC<OptionInputProps> = ({
  id,
  optionNumber,
  value,
  onChange,
  placeholder,
  className = '',
  disabled = false,
}) => {
  return (
    <div className={`w-full ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-2">
        Option #{optionNumber}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full p-4 bg-gray-100 border border-gray-200 rounded-lg text-gray-800 
                    focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition 
                    ${disabled ? 'opacity-70 cursor-not-allowed' : ''}`}
      />
    </div>
  );
};