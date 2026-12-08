import React from 'react';
import { AiOutlinePlus } from 'react-icons/ai';
import { FaTrash } from 'react-icons/fa';

import { TextInput } from './TextInput';

export type Source = {
  title: string;
  url: string;
};

type DynamicSourceInputsProps = {
  sources: Source[];
  onSourceChange: (index: number, field: keyof Source, value: string) => void;
  onAddSource: () => void;
  onRemoveSource: (index: number) => void;
};

export const DynamicSourceInputs: React.FC<DynamicSourceInputsProps> = ({
  sources,
  onSourceChange,
  onAddSource,
  onRemoveSource,
}) => {
  return (
    <div className="space-y-4">
      {sources.map((source, index) => (
        <div key={index}>
          <label className="block text-xs text-textSubtle mb-2 uppercase">
            Source {index + 1}
          </label>
          <div className="flex items-center gap-4">
            <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                id={`source-title-${index}`}
                label="Title"
                value={source.title}
                onChange={(e) => onSourceChange(index, 'title', e.target.value)}
                className="w-full"
                isText
              />
              <TextInput
                id={`source-url-${index}`}
                label="Url"
                value={source.url}
                onChange={(e) => onSourceChange(index, 'url', e.target.value)}
                className="w-full"
                isText
              />
            </div>
            {index > 0 ? (
              <button
                type="button"
                onClick={() => onRemoveSource(index)}
                className="text-red transition-colors"
                aria-label={`Remove Source #${index + 1}`}
              >
                <FaTrash size={16} />
              </button>
            ): (
              <div className="w-4" aria-hidden="true" /> 
            )}
          </div>
        </div>
      ))}

      <div className="flex items-center gap-4 pt-2">
        <div className="flex-grow">
          <button
            type="button"
            onClick={onAddSource}
            className="flex items-center justify-center w-full py-2 border border-dashed border-stateSoft/15 rounded-full 
                      hover:border-badgeBlueAccent transition-colors duration-200 font-medium"
          >
            <AiOutlinePlus size={20} className="mr-2" />
            Add more sources
          </button>
        </div>
        <div className="w-4" aria-hidden="true" /> 
      </div>
    </div>
  );
};
