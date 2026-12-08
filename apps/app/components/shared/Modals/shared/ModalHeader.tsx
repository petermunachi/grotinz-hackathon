import React, { ReactElement } from "react";
import { IoChevronBackOutline, IoCloseOutline } from "react-icons/io5";
import Image from "next/image";

interface HeaderPropsI {
  header?: string | React.ReactNode;
  handleCloseModal: () => void;
  handleGoBack?: () => void;
  isDark?: boolean;
  className?: string;
  hasHeaderImage?: string;
}

const ModalHeader = ({
  header,
  handleCloseModal,
  handleGoBack,
  isDark,
  className = "",
  hasHeaderImage = ""
}: HeaderPropsI): ReactElement => {
  let renderHeader;
  if (header) {
    if (typeof header === "string")
      renderHeader = (
        <h2
          className={`text-center text-lg font-bold capitalize
         ${ isDark ? "text-bgGray" : "text-darkGray" }`}
        >
          {header}
        </h2>
      );
    else renderHeader = header;
  }

  return (
    <header
      className={`relative mx-4
      ${ header
          ? `flex min-h-[3.5rem] items-center justify-center gap-4 p-4`
          : ""
        }
      ${ className }`}
    >
      {handleGoBack && (
        <button
          type="button"
          className={`
            absolute left-4 top-4
            flex items-center justify-center
            w-9 h-9 rounded-full
            transition-all duration-200
            ${isDark 
              ? "bg-gray-700 text-alto hover:bg-gray-600" 
              : "bg-bgGray text-[#1E1E1E] hover:bg-gray-300"}
          `}
          onClick={handleGoBack}
        >
          <IoChevronBackOutline size={20} className="mx-auto"/>
        </button>
      )}
      <div className="flex flex-col items-center pt-10">
        {hasHeaderImage && (
          <Image
            src={hasHeaderImage}
            width={61}
            height={60}
            alt="wallet"
            className="mb-4 mt-1"
          />
        )}
        {renderHeader}
      </div>

      <button
        type="button"
        className={`
          absolute right-4 top-4
          flex items-center justify-center
          w-9 h-9 rounded-full
          transition-all duration-200
          ${isDark 
            ? "bg-gray-700 text-alto hover:bg-gray-600" 
            : "bg-bgGray text-[#1E1E1E] hover:bg-gray-300"}
        `}
        onClick={handleCloseModal}
      >
        <IoCloseOutline size={20} />
      </button>
    </header>
  );
};

export default ModalHeader;
