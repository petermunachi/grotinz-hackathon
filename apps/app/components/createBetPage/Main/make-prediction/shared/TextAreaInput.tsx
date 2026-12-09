import React from 'react';

type TextAreaInputProps = {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  maxLength: number;
  className?: string;
};

export const TextAreaInput: React.FC<TextAreaInputProps> = ({ id, label, value, onChange, onBlur, maxLength, className = '' }) => {
  const charsLeft = maxLength - value.length;

  return (
    <div className={`w-full ${className}`}>
      <div className="relative">
        <textarea
          id={id}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          maxLength={maxLength}
          rows={4}
          className="peer w-full p-4 pt-6 bg-bgMuted rounded-xl resize-none
                      outline-none 
                      border border-transparent transition
                      focus:border-badgeBlueAccent
                      focus:ring-4 focus:ring-[#65A0FD66]
                      focus:ring-offset-1 focus:ring-offset-white"
          placeholder=" " // DO NOT REMOVE
        />
        <label
          htmlFor={id}
          className="absolute text-sm lg:text-base text-gray-500 duration-300 transform 
                     -translate-y-4 scale-75 top-5 z-10 origin-[0] left-4
                     peer-placeholder-shown:scale-100 
                     peer-placeholder-shown:translate-y-0 
                     peer-focus:scale-75 
                     peer-focus:-translate-y-4"
        >
          {label}
        </label>
      </div>
      <p className="text-right text-sm text-gray-500 mt-1">
        {charsLeft} characters left
      </p>
    </div>
  );
};