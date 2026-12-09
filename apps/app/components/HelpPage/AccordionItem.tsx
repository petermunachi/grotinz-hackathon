// app/components/AccordionItem.tsx
import React from "react";

interface AccordionItemProps {
  id: string;
  title: string;
  isOpen: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

const AccordionItem: React.FC<AccordionItemProps> = ({
  id,
  title,
  isOpen,
  onClick,
  children,
}) => {
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      {/* Accordion Header/Button */}
      <button
        type="button"
        onClick={onClick}
        aria-expanded={isOpen}
        aria-controls={`content-${id}`}
        className="w-full flex justify-between items-center p-4 text-left font-medium text-gray-800 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <span>{title}</span>
        {/* Plus/Minus Icon */}
        <span className="text-gray-500">
          {isOpen ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          )}
        </span>
      </button>

      {/* Collapsible Content */}
      <div
        id={`content-${id}`}
        className={`transition-all duration-300 ease-in-out overflow-hidden ${
          isOpen ? "max-h-96" : "max-h-0"
        }`}
      >
        <div className="p-4 border-t border-gray-200 text-gray-600">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AccordionItem;
