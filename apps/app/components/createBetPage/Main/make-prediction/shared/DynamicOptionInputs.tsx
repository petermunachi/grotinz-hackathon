import React from 'react';
import { AiOutlinePlus } from 'react-icons/ai';
import { FaTrash } from 'react-icons/fa';

import { TextInput } from './TextInput';

type DynamicOptionInputsProps = {
  label: string;
  options: string[];
  requiredOptionsCount: number;
  onOptionChange: (index: number, value: string) => void;
  onAddOption: () => void;
  onRemoveOption: (index: number) => void;
};

export const DynamicOptionInputs: React.FC<DynamicOptionInputsProps> = ({
  label,
  options,
  requiredOptionsCount,
  onOptionChange,
  onAddOption,
  onRemoveOption,
}) => {
  return (
    <div>
      <p className="text-base font-medium mb-4">{label}</p>
      <div className="space-y-4">
        {options.map((value, index) => (
          <div key={index} className="flex items-center gap-4">
            <div className="flex-grow">
              <TextInput
                id={`option-${index}`}
                label={`Option #${index + 1}`}
                value={value}
                onChange={(e) => onOptionChange(index, e.target.value)}
                className="w-full"
              />
            </div>
            {index >= requiredOptionsCount ? (
              <button
                type="button"
                onClick={() => onRemoveOption(index)}
                className="text-stateRed transition-colors"
                aria-label={`Remove Option #${index + 1}`}
              >
                <FaTrash size={14} />
              </button>
            ) : (
              <div className="w-4 h-4" aria-hidden="true" />
            )}
          </div>
        ))}

        <div className="flex items-center gap-4">
          <div className="flex-grow">
            <button
              onClick={onAddOption}
              className="flex items-center justify-center w-full py-2 border border-dashed border-stateSoft/15 rounded-full 
                        hover:border-badgeBlueAccent transition-colors duration-200 font-medium"
            >
              <AiOutlinePlus size={20} className="mr-2 text-iconMuted" />
              Add more options
            </button>
          </div>
          <div className="w-4" aria-hidden="true" /> 
        </div>
      </div>
    </div>
  );
};