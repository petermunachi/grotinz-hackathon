import React, { useEffect, useRef, useState } from 'react';
import { BsFillGridFill } from 'react-icons/bs';
import { FaThList } from 'react-icons/fa';
import { MdFilterList, MdKeyboardArrowDown } from 'react-icons/md';
import { CATEGORIES } from 'utils/categories';
import { BetStatusEnum } from 'utils/types.type';

export interface FilterState {
  status: BetStatusEnum | 'all';
  category: string | 'all';
  dateSort: 'newest' | 'oldest' | 'none';
  poolSizeSort: 'high' | 'low' | 'none';
}

interface FilterBarProps {
  setIsListed: (isListed: boolean) => void;
  isListView: boolean;
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  isMobile?: boolean;
}

const FilterBar: React.FC<FilterBarProps> = ({ 
  setIsListed, 
  isListView, 
  filters, 
  onFilterChange,
  isMobile = false
}) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      Object.values(dropdownRefs.current).forEach((ref) => {
        if (ref && !ref.contains(event.target as Node)) {
          setOpenDropdown(null);
        }
      });
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: BetStatusEnum.LIVE, label: 'Live' },
    { value: BetStatusEnum.AWAITING_RESULT, label: 'Awaiting Result' },
    { value: BetStatusEnum.CHALLENGE_PERIOD, label: 'Challenge' },
    { value: BetStatusEnum.RESOLVED, label: 'Concluded' },
    { value: BetStatusEnum.CANCELLED, label: 'Cancelled' },
    { value: BetStatusEnum.UNRESOLVED, label: 'Unresolved' },
  ];

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    ...Object.values(CATEGORIES).map((cat) => ({
      value: cat.id,
      label: cat.title,
    })),
  ];

  const dateSortOptions = [
    { value: 'none', label: 'No Sort' },
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
  ];

  const poolSizeSortOptions = [
    { value: 'none', label: 'No Sort' },
    { value: 'high', label: 'Highest First' },
    { value: 'low', label: 'Lowest First' },
  ];

  const getStatusLabel = () => {
    return statusOptions.find(opt => opt.value === filters.status)?.label || 'Status';
  };

  const getCategoryLabel = () => {
    return categoryOptions.find(opt => opt.value === filters.category)?.label || 'Category';
  };

  const getDateSortLabel = () => {
    if (filters.dateSort === 'none') {
      return 'Date Created';
    }
    return dateSortOptions.find(opt => opt.value === filters.dateSort)?.label || 'Date Created';
  };

  const getPoolSizeSortLabel = () => {
    if (filters.poolSizeSort === 'none') {
      return 'Pool size';
    }
    return poolSizeSortOptions.find(opt => opt.value === filters.poolSizeSort)?.label || 'Pool size';
  };

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    const newFilters: FilterState = { ...filters };
    
    // If setting a sort, clear the other sort to ensure only one is active
    if (key === 'dateSort' && value !== 'none') {
      newFilters.poolSizeSort = 'none';
    } else if (key === 'poolSizeSort' && value !== 'none') {
      newFilters.dateSort = 'none';
    }
    
    // Update the specific filter
    if (key === 'status') {
      newFilters.status = value as BetStatusEnum | 'all';
    } else if (key === 'category') {
      newFilters.category = value as string;
    } else if (key === 'dateSort') {
      newFilters.dateSort = value as 'newest' | 'oldest' | 'none';
    } else if (key === 'poolSizeSort') {
      newFilters.poolSizeSort = value as 'high' | 'low' | 'none';
    }
    
    onFilterChange(newFilters);
    setOpenDropdown(null);
  };

  const renderDropdown = (
    id: string,
    label: string,
    options: { value: any; label: string }[],
    currentValue: any
  ) => {
    const isOpen = openDropdown === id;
    return (
      <div className="relative" ref={(el) => { dropdownRefs.current[id] = el; }}>
        <button
          onClick={() => setOpenDropdown(isOpen ? null : id)}
          className="flex items-center space-x-1 rounded-full border border-dashed border-stateSoft/10 px-3 py-1 text-sm font-medium text-textMuted hover:border-stateSoft/30 transition-colors"
        >
          <MdFilterList size={14}/>
          <span>{label}</span>
          <MdKeyboardArrowDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        {isOpen && (
          <div className="absolute top-full left-0 mt-2 z-50 bg-white border border-gray-200 rounded-lg shadow-lg min-w-[180px] max-h-60 overflow-y-auto">
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => handleFilterChange(id as keyof FilterState, option.value)}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors ${
                  currentValue === option.value ? 'bg-gray-50 font-medium' : ''
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`flex ${isMobile ? 'flex-col' : 'items-center justify-between'} ${isMobile ? 'gap-4' : ''} ${isMobile ? 'py-4' : 'py-6'}`}>
      <div className={`flex ${isMobile ? 'flex-wrap gap-2' : 'items-center space-x-3'} ${isMobile ? 'overflow-x-auto' : ''}`}>
        {renderDropdown('status', getStatusLabel(), statusOptions, filters.status)}
        {renderDropdown('category', getCategoryLabel(), categoryOptions, filters.category)}
        {renderDropdown('dateSort', getDateSortLabel(), dateSortOptions, filters.dateSort)}
        {renderDropdown('poolSizeSort', getPoolSizeSortLabel(), poolSizeSortOptions, filters.poolSizeSort)}
      </div>

      <div className={`flex items-center overflow-hidden rounded-lg border border-gray-200 shadow-sm ${isMobile ? 'self-start' : ''}`}>
        <button
          onClick={() => setIsListed(true)}
          className={`${isMobile ? 'p-2' : 'p-3'} transition-colors ${isListView ? 'bg-gray-100' : 'bg-white text-gray-500 hover:bg-gray-100'}`}
        >
          <FaThList size={isMobile ? 12 : 14} color={isListView ? 'black' : 'gray'} />
        </button>
        <div className="h-full w-px bg-gray-200" />
        <button
          onClick={() => setIsListed(false)}
          className={`${isMobile ? 'p-2' : 'p-3'} transition-colors ${!isListView ? 'bg-gray-100' : 'bg-white text-gray-500 hover:bg-gray-100'}`}
        >
          <BsFillGridFill size={isMobile ? 14 : 16} color={!isListView ? 'black' : 'gray'} />
        </button>
      </div>
    </div>
  );
};

export default FilterBar;