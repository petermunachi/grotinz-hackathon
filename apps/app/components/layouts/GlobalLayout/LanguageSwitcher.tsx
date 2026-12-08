'use client';

import React, { useEffect,useRef, useState } from 'react';
import { MdPublic } from "react-icons/md";
import { useLocale } from 'utils/I18nProviderWrapper';

const LOCALES = [
  { code: 'kr', label: '한국어' },
  { code: 'en', label: 'English' },
];

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleDropdown = () => setIsOpen((prev) => !prev);

  const selectLocale = (code: string) => {
    setLocale(code);
    setTimeout(() => {
      setIsOpen(false);
    }, 0);
    const url = new URL(window.location.href);
    const defaultLocale = process.env.NEXT_PUBLIC_DEFAULT_LOCALE || 'en';

    if (code === defaultLocale) {
      url.searchParams.delete('lang');
    } else {
      url.searchParams.set('lang', code);
    }
    window.history.replaceState({}, '', url.toString());
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        isOpen &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const currentLabel = LOCALES.find((l) => l.code === locale)?.label || 'Select';
  return (
    <div
      ref={dropdownRef}
      className="relative md:min-w-[100px] md:rounded-lg md:border border-gray-300 bg-white text-text-dark dark:text-text-light text-sm md:px-3 md:py-2 cursor-pointer select-none"
      onClick={toggleDropdown}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleDropdown();
        }
      }}
      role="combobox"
      aria-expanded={isOpen}
      aria-haspopup="listbox"
      aria-label="Language selector"
    >
      <div className='md:flex gap-1 justify-center items-center border rounded-full p-[6px] md:border-0 md:p-0'>
        <MdPublic size={20} color="#1976d2" />
        <span className='hidden md:flex'>{currentLabel}</span>
      </div>
      {isOpen && (
        <div
          role="listbox"
          className="absolute min-w-[100px] top-full left-0 w-full mt-1 max-h-40 overflow-auto rounded-lg border border-gray-300 bg-white z-10"
        >
          {LOCALES.map((l) => (
            <div
              key={l.code}
              role="option"
              aria-selected={l.code === locale}
              tabIndex={-1}
              className={`px-3 py-1 cursor-pointer hover:bg-gray-200  ${
                l.code === locale ? 'font-semibold bg-gray-100' : ''
              }`}
              onClick={() => selectLocale(l.code)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectLocale(l.code);
                }
              }}
            >
              {l.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
