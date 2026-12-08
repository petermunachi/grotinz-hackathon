import React, { useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";

import {
  DropdownOption as ElegantDropdownOption,
  ElegantDropdown,
} from "./ElegantDropdown";

interface Option {
  value: string;
  label: string;
  icon?: React.ReactNode;
  tzRawFormat?: string;
}

interface CustomDropdownProps {
  options?: Option[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  isSearchable?: boolean;
  valueRenderer?: () => React.ReactNode;
  customOptions?: ElegantDropdownOption[];
  customValue?: string | React.ReactNode;
  onCustomChange?: (value: string) => void;
  showTimeInputForCustom?: boolean;
  showOnlyTimeInputForCustom?: boolean;
  onTimeChange?: (time: string) => void;
  initialTime?: string;
  selectedDateForCustom?: Date;
  onDateChangeForCustom?: (date: Date) => void;
}

// --- Icons ---
const CheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);
const ChevronDownIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"></polyline>
  </svg>
);
const SearchIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
);

export const CustomDropdown: React.FC<CustomDropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = "Select an option",
  isSearchable = false,
  valueRenderer,
  customOptions,
  customValue,
  onCustomChange,
  showTimeInputForCustom,
  showOnlyTimeInputForCustom = false,
  onTimeChange,
  initialTime,
  selectedDateForCustom,
  onDateChangeForCustom,
}) => {
  const [isMainOpen, setIsMainOpen] = useState(false);
  const [isCustomPanelOpen, setIsCustomPanelOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isCustomOnlyMode = !options;

  const filteredOptions = useMemo(() => {
    if (!isSearchable || !searchTerm) {
      return options;
    }

    return options?.filter((option) =>
      (option.tzRawFormat || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [options, searchTerm, isSearchable]);

  const selectedOption = !isCustomOnlyMode
    ? options?.find((opt) => opt.value === value)
    : undefined;

  const selectedCustomOption = customOptions?.find(
    (opt) => opt.value === customValue
  );

  const getDisplayLabel = () => {
    if (value === 'custom') {
      const labelParts = [];

      if (selectedDateForCustom && showTimeInputForCustom) {
        labelParts.push(format(selectedDateForCustom, "MMM d, yyyy"));
      }

      if (initialTime && (showTimeInputForCustom || showOnlyTimeInputForCustom)) {
        const [h, m] = initialTime.split(':');
        const timeObject = new Date(0, 0, 0, Number(h), Number(m));
        labelParts.push(format(timeObject, 'h:mm a'));
      }

      if (labelParts.length > 0) {
        return labelParts.join(' at ');
      }
      
      return selectedOption?.label || 'Custom';
    }

    if (isCustomOnlyMode) {
      return selectedCustomOption?.label;
    }
    return selectedOption?.label;
  };

  const displayLabel = getDisplayLabel();

  const hasSelection = isCustomOnlyMode ? !!selectedCustomOption : !!selectedOption;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsMainOpen(false);
        setIsCustomPanelOpen(false);
        setSearchTerm("");
      }
    };
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMainOpen(false);
        setIsCustomPanelOpen(false);
        setSearchTerm("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscapeKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, []);

  useEffect(() => {
    if (isMainOpen && isSearchable) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isMainOpen, isSearchable]);

  const handleSelectOption = (optionValue: string) => {
    onChange?.(optionValue);
    setIsMainOpen(false);
    setSearchTerm("");
    if (optionValue === "custom" && customOptions) {
      setIsCustomPanelOpen(true);
    } else {
      setIsCustomPanelOpen(false);
    }
  };

  const handleCustomSelect = (customOptionValue: string) => {
    onCustomChange?.(customOptionValue);
  };

  const handleTriggerClick = () => {
    if (isCustomOnlyMode) {
      setIsCustomPanelOpen(!isCustomPanelOpen);
    } else {
      setIsMainOpen(!isMainOpen);
      if (isCustomPanelOpen) setIsCustomPanelOpen(false);
    }
  };

  const renderIcon = (icon: React.ReactNode) => {
    if (!icon) return null;
    if (typeof icon === 'string') {
      return <span className={icon}></span>;
    }
    return icon;
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        type="button"
        onClick={handleTriggerClick}
        className="w-full flex justify-between items-center px-4 py-3 bg-bgMuted border border-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all"
      >
        <div className="flex flex-col items-start text-left">
          <span className="text-xs text-textMuted">{placeholder}</span>
          <div className="text-base font-medium text-black mt-1">
            {valueRenderer && hasSelection ? (
              valueRenderer()
            ) : (
              displayLabel || 
              <>
                {customValue ? <span>{customValue}</span> : <span>Select...</span>}
              </>
            )}
          </div>
        </div>
        <span
          className={`transition-transform duration-200 ${
            isMainOpen || isCustomPanelOpen ? "rotate-180" : ""
          }`}
        >
          <ChevronDownIcon />
        </span>
      </button>
      
      {isMainOpen && !isCustomOnlyMode && options && (
        <div className="absolute w-full mt-2 bg-white rounded-xl shadow-lg border border-gray-100 z-20 p-1 flex flex-col">
          {isSearchable && (
            <div className="sticky top-0 bg-white p-2 z-10">
              <div className="relative">
                   <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                     <SearchIcon />
                   </span>
                   <input
                     ref={searchInputRef}
                     type="text"
                     placeholder="Search..."
                     className="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                   />
              </div>
            </div>
          )}

          <ul className="flex flex-col gap-1 max-h-60 overflow-y-auto">
            {filteredOptions && filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <li key={option.value}>
                  <button
                    type="button"
                    onClick={() => handleSelectOption(option.value)}
                    className="w-full flex items-center justify-between p-3 rounded-lg text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
                  >
                    <div className="flex items-center gap-3">
                      {option?.icon ? renderIcon(option.icon) : null}
                      <span className="font-medium">{option.label}</span>
                    </div>
                    {value === option.value && <CheckIcon />}
                  </button>
                </li>
              ))
            ) : (
                  <li className="px-3 py-4 text-center text-sm text-textMuted">
                      No options found.
                  </li>
            )}
          </ul>
        </div>
      )}

      {isCustomPanelOpen &&
        customOptions &&
        typeof(customValue) === 'string' &&
        onCustomChange && (
          <div className="absolute w-full mt-2 z-10">
            <ElegantDropdown
              options={customOptions}
              value={customValue}
              onChange={handleCustomSelect}
              showTimeInput={showTimeInputForCustom}
              onTimeChange={onTimeChange}
              initialTime={initialTime}
              selectedDate={selectedDateForCustom}
              onDateChange={onDateChangeForCustom}
              showOnlyTimeInput={showOnlyTimeInputForCustom}
            />
          </div>
        )}
    </div>
  );
};