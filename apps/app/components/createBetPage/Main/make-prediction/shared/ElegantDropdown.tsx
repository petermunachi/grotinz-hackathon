import React, { useCallback,useEffect,useRef,useState } from "react";
import {
addMonths, eachDayOfInterval, endOfMonth, endOfWeek,   format, isFuture,
isSameDay, isSameMonth, isToday, startOfMonth, startOfWeek, subMonths} from 'date-fns';
import Image from "next/image";

export interface DropdownOption {
  value: string;
  label: string;
  icon: React.ReactNode;
}

interface ElegantDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  showTimeInput?: boolean;
  showOnlyTimeInput?: boolean;
  selectedDate?: Date;
  onDateChange?: (date: Date) => void;
  onTimeChange?: (time: string) => void;
  initialTime?: string;
  className?: string;
}

const CheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-700">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

const ChevronLeftIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
);
const ChevronRightIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
);

const TimeInput = ({
  initialTime = "17:15",
  onChange,
}: {
  initialTime?: string;
  onChange?: (time: string) => void;
}) => {
  const [time, setTime] = useState(initialTime);
  const [selectedPart, setSelectedPart] = useState<'hh' | 'mm' | null>(null);
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTime(initialTime);
  }, [initialTime]);

  const parseTime = (timeStr: string) => {
    const [hoursStr, minutesStr] = timeStr.split(":");
    return {
      hours: parseInt(hoursStr, 10),
      minutes: parseInt(minutesStr, 10),
    };
  };

  const formatTime = (hours: number, minutes: number) => {
    const hrs = String(hours).padStart(2, "0");
    const mins = String(minutes).padStart(2, "0");
    return `${hrs}:${mins}`;
  };

  const updateTime = useCallback((newHours: number, newMinutes: number) => {
    const formatted = formatTime(newHours, newMinutes);
    setTime(formatted);
    onChange?.(formatted);
  }, [onChange]);

  const { hours, minutes } = parseTime(time);
  const ampm = hours >= 12 ? "PM" : "AM";
  const displayHours = String(hours % 12 || 12).padStart(2, "0");
  const displayMinutes = String(minutes).padStart(2, "0");

  const handlePartClick = (part: 'hh' | 'mm') => {
    setSelectedPart(part);
    setInputValue(""); 
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleAMPMClick = () => {
    const newHours = hours >= 12 ? hours - 12 : hours + 12;
    updateTime(newHours, minutes);
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const currentVal = e.target.value;
    const numericVal = currentVal.replace(/[^0-9]/g, "").slice(-2);
    setInputValue(numericVal);

    if (numericVal === "") return;

    let num = parseInt(numericVal, 10);

    if (selectedPart === 'hh') {
      if (num > 12) {
        num = parseInt(numericVal.slice(-1), 10);
        setInputValue(String(num)); 
      }
      
      if ((num === 0 && numericVal.length < 2) || (num === 0 && numericVal.length === 2)) {
          return;
      }
      
      const isPM = ampm === 'PM';
      let newHours24;
      if (isPM) {
        newHours24 = num === 12 ? 12 : num + 12;
      } else { 
        newHours24 = num === 12 ? 0 : num;
      }
      updateTime(newHours24, minutes);

    } else if (selectedPart === 'mm') {
      if (num > 59) {
        num = parseInt(numericVal.slice(-1), 10);
        setInputValue(String(num));
      }
      updateTime(hours, num);
    }
  };

  const handleInputBlur = () => {
    if (inputValue === "00") {
      const { hours: initialHours, minutes: initialMinutes } = parseTime(initialTime);
      if (selectedPart === 'hh') {
        updateTime(initialHours, minutes);
      } else if (selectedPart === 'mm') {
        updateTime(hours, initialMinutes);
      }
    }
    setSelectedPart(null);
    setInputValue("");
  };

  const renderHiddenInput = () => {
    if (!selectedPart) return null;
    return (
      <input
        ref={inputRef}
        type="text" 
        inputMode="numeric" 
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleInputBlur}
        className="absolute inset-0 w-full h-full opacity-0 cursor-default"
      />
    );
  };

  return (
    <div className="flex items-center space-x-1 bg-blue-50 border border-blue-300 rounded-lg px-3 py-2 w-max relative tabular-nums">
      <Image
        src="/imgs/time_input.png"
        alt="Clock"
        width={20}
        height={20}
        className="text-gray-500 flex-shrink-0 mr-1"
      />
      <div
        className={`relative cursor-pointer px-1 rounded ${
          selectedPart === "hh" ? "bg-bgMuted" : ""
        }`}
        onClick={() => handlePartClick("hh")}
      >
        <span className="text-base font-medium text-gray-800 tracking-wider">
          {selectedPart === 'hh' ? (
            <>
              {inputValue ? inputValue.padEnd(2, '\u00A0') : displayHours}
              <span className="animate-blink relative top-[-2px]">|</span>
            </>
          ) : (
            displayHours
          )}
        </span>
        {selectedPart === 'hh' && renderHiddenInput()}
      </div>
      <span className="text-base font-medium text-gray-800 animate-pulse">:</span>
      <div
        className={`relative cursor-pointer px-1 rounded ${
          selectedPart === "mm" ? "bg-bgMuted" : ""
        }`}
        onClick={() => handlePartClick("mm")}
      >
        <span className="text-base font-medium text-gray-800 tracking-wider">
          {selectedPart === 'mm' ? (
            <>
              {inputValue ? inputValue.padEnd(2, '\u00A0') : displayMinutes}
              <span className="animate-blink relative top-[-2px]">|</span>
            </>
          ) : (
            displayMinutes
          )}
        </span>
        {selectedPart === 'mm' && renderHiddenInput()}
      </div>
      <div
        className="relative cursor-pointer px-2 rounded"
        onClick={handleAMPMClick}
      >
        <span className="text-base font-medium text-gray-800">{ampm}</span>
      </div>
    </div>
  );
};

const DatePicker = ({ selectedDate, onDateChange }: { selectedDate: Date, onDateChange: (date: Date) => void }) => {
    const [currentMonth, setCurrentMonth] = useState(startOfMonth(selectedDate));

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);
    
    const days = eachDayOfInterval({ start: startDate, end: endDate });
    const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    const sendDateOnly = (day: Date) => {
      const onlyDate = new Date(day.getFullYear(), day.getMonth(), day.getDate());
      onDateChange(onlyDate);
    };
    
    return (
      <div className="bg-white rounded-xl shadow-md border border-gray-200/80 p-4 w-full">
        <div className="flex items-center justify-between mb-4">
          <button onClick={prevMonth} className="p-1 rounded-full hover:bg-gray-100"><ChevronLeftIcon /></button>
          <h3 className="font-semibold text-gray-800">{format(currentMonth, 'MMMM yyyy')}</h3>
          <button onClick={nextMonth} className="p-1 rounded-full hover:bg-gray-100"><ChevronRightIcon /></button>
        </div>
        <div className="grid grid-cols-7 gap-y-2 text-center text-sm">
          {dayNames.map(day => <div key={day} className="font-medium text-gray-500">{day}</div>)}
          {days.map(day => {
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isSelected = isSameDay(day, selectedDate);
            const isTodayDate = isToday(day);
            const isFutureDate = isFuture(day) || isTodayDate;

            return (
              <button
                key={day.toString()}
                disabled={!isFutureDate}
                onClick={() => sendDateOnly(day)}
                className={`
                  w-9 h-9 flex items-center justify-center rounded-full transition-colors
                  ${isCurrentMonth && isFutureDate ? 'hover:bg-gray-100' : ''}
                  ${!isCurrentMonth ? 'text-gray-300' : 'text-gray-700'}
                  ${isTodayDate ? 'font-bold' : ''}
                  ${isSelected ? 'bg-badgeBlueAccent text-white hover:bg-badgeBlueStrong' : ''}
                  ${!isFutureDate ? 'text-gray-300 cursor-not-allowed' : ''}
                `}
              >
                {format(day, 'd')}
              </button>
            );
          })}
        </div>
      </div>
  );
};


export const ElegantDropdown: React.FC<ElegantDropdownProps> = ({
  options,
  value,
  onChange,
  showTimeInput = false,
  showOnlyTimeInput = false,
  selectedDate,
  onDateChange,
  onTimeChange,
  initialTime,
  className = "",
}) => {
  return (
    <div className={`flex flex-col lg:flex-row items-stretch lg:items-start gap-4 ${className}`}>

      <div className="bg-white rounded-xl shadow-md border border-gray-200/80 p-1.5 w-full lg:w-64 flex-shrink-0">
        <ul className="flex flex-col gap-1">
          {options.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                onClick={() => onChange(option.value)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none transition-colors 
                            ${value === option.value ? "bg-gray-100" : ""}`}
              >
                <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-gray-500">{option.icon}</div>
                <span className="font-medium text-gray-800 flex-grow">{option.label}</span>
                {value === option.value && (<div className="flex-shrink-0"><CheckIcon /></div>)}
              </button>
            </li>
          ))}
        </ul>

        {(showOnlyTimeInput || showTimeInput) && (
          <div className="px-1.5 pt-2 pb-1">
             <div className="border-t border-stateSoft/10 mb-3 -mx-1.5"></div>
             <TimeInput onChange={onTimeChange} initialTime={initialTime} />
          </div>
        )}
      </div>

      {showTimeInput && selectedDate && onDateChange && (
        <div className="w-full lg:w-80">
            <DatePicker selectedDate={selectedDate} onDateChange={onDateChange} />
        </div>
      )}
    </div>
  );
};
