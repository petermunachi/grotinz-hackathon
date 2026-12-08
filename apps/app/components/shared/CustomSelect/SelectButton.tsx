import React from "react";
import { Props as SelectI } from "react-select";
import { useLingui } from "@lingui/react/macro";

import ChevronDown from "components/icons/ChevronDown";

interface PropsI extends SelectI {
  selectedValueLabel: string | React.ReactNode;
  label?: React.ReactNode;
  placeholder: string | React.ReactNode;
  isShown: boolean;
  isWhite?: boolean;
  className?: string;
}

const SelectButton = ({ label, selectedValueLabel, placeholder, isShown, isWhite }: PropsI) => {
  const {t} = useLingui();
  return (
    <div className="relative flex h-full w-full items-center justify-between gap-3 capitalize">
      <div className="relative max-w-[calc(100%_-_1.25rem)]">
        {label || selectedValueLabel || placeholder || t`Select`}
      </div>
      <ChevronDown
        className={`w-2 transition-all ${ isShown ? "rotate-180" : "rotate-0" }`}
        fill={isWhite ? "black" : "white"}
      />
    </div>
  );
};

export default SelectButton;
