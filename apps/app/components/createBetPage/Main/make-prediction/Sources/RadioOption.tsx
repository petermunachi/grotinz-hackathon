import React from 'react';

type RadioOptionProps = {
  id: string;
  label: string;
  description: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
};

export const RadioOption: React.FC<RadioOptionProps> = ({
  id,
  label,
  description,
  value,
  checked,
  onChange,
}) => {
  return (
    <label
      htmlFor={id}
      className={`flex items-start pt-4 rounded-lg cursor-pointer transition-colors ${
        checked ? 'border-blue' : ''
      }`}
    >
      <input
        id={id}
        type="radio"
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="sr-only"
      />
      <div
        className="w-6 h-6 rounded-md flex-shrink-0 flex items-center border justify-center mt-0.5 transition-colors bg-bgMuted border-stateSoft/10"
      >
        {checked && <div className="w-[15px] h-[15px] bg-badgeBlueStrong rounded-sm" />}
      </div>
      <div className="ml-4">
        <h3>{label}</h3>
        <p className="text-textMuted text-sm">{description}</p>
      </div>
    </label>
  );
};