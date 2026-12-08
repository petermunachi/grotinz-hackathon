import React, { useEffect, useLayoutEffect, useState } from "react";
import { Props as SelectI } from "react-select";
import useResponsive from "hooks/useResponsive";

import { Required } from "components/createBetPage/Main/shared/FormWrapper";

import DropdownBox from "../DropdownBox";
import { VoidFunctionT } from "../Modals/PopperModal";

import AsyncSelectButton from "./AsyncSelectButton";
import SelectButton from "./SelectButton";
import SelectModal from "./SelectModal";
import SyncSelectButton from "./SyncSelectButton";

const buttonLocalClass = `block box-border rounded-md border border-solid p-4 text-sm
                          transition-all hover:outline hover:outline-2 focus:outline focus:outline-2 w-full !h-12`;

interface OptionsI {
  label: React.ReactNode | string;
  value?: string;
  options?: OptionsI[];
}

interface OptionI {
  value: any;
  label: any;
}

export interface CustomSelectPropsI extends SelectI {
  handleOnChange: (newValue: any) => void;
  onButtonClick?: () => void;
  isRequired?: boolean;
  label?: string | React.ReactNode;
  buttonPlaceholder?: string | React.ReactNode;
  buttonLabel?: React.ReactNode;
  modalFooter?: string | React.ReactNode;
  wrapperClassName?: string;
  buttonClassName?: string;
  modalHeader?: string | React.ReactNode;
  modalClassName?: string;
  dropDownClassName?: string;
  dropDownWrapperClassName?: string;
  isAsync?: boolean;
  isWhite?: boolean;
  isModal?: boolean;
  defaultValue?: OptionI;
  value?: OptionI;
  [key: string]: any;
}

const CustomSelect = ({
  label,
  isRequired,
  handleOnChange,
  onButtonClick,
  buttonPlaceholder,
  modalFooter,
  wrapperClassName = "",
  buttonClassName = "",
  modalHeader = "",
  modalClassName = "",
  dropDownClassName = "",
  dropDownWrapperClassName = "",
  buttonLabel,
  isAsync,
  isWhite,
  isModal,
  ...props
}: CustomSelectPropsI) => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [numberOfOptions, setNumberOfOptions] = useState<number>(0);
  const [selectedValueLabel, setSelectedValueLabel] = useState<string>(
    // @ts-ignore
    props.defaultValue?.label || props.value?.label || ""
  );

  const { isMobile } = useResponsive();

  const isMobileModal = isMobile || isModal;

  const handleCloseModal = () => setIsModalOpen(false);

  const handleOnSelectChange = (newValue: any, cbFn?: () => void) => {
    handleOnChange(newValue);
    setSelectedValueLabel(newValue.label);
    if (isMobileModal) setIsModalOpen(false);
    if (typeof cbFn === "function") cbFn();
    else if (isMobileModal && isModalOpen) handleCloseModal();
  };

  const handleOnModalButtonClick = () => {
    setIsModalOpen((prevState) => !prevState);
    if (onButtonClick) onButtonClick();
  };

  let renderHeader = <></>;
  if (label) {
    if (typeof label === "string") {
      renderHeader = (
        <label className="mb-3 block text-deepGray">
          {label}
          {isRequired && <Required />}
        </label>
      );
    } else renderHeader = <>{label}</>;
  }

  useLayoutEffect(() => {
    if (props?.options) {
      let newNumberOfOptions = 0;

      (props?.options as OptionsI[])?.forEach((option) => {
        if (option?.options) {
          newNumberOfOptions = option?.options.length;
        } else ++newNumberOfOptions;
      });

      setNumberOfOptions(newNumberOfOptions);
    }
  }, [props?.options]);

  useEffect(() => {
    if (props.value?.label && props.value?.label !== selectedValueLabel) {
      setSelectedValueLabel(props.value?.label);
    }
  }, [props.value?.label]);

  let buttonThemeClass;
  if (isWhite) buttonThemeClass = "border-black/40 bg-transparent outline-coolBlue/20";
  else buttonThemeClass = "border-white/20 bg-snowWhite outline-white/20 text-deepGray";

  return (
    <section className={wrapperClassName}>
      {renderHeader}
      {isMobileModal ? (
        <>
          <button
            type="button"
            className={`${ buttonLocalClass } ${ buttonThemeClass } ${ buttonClassName }`}
            onClick={handleOnModalButtonClick}
          >
            <SelectButton
              isShown={isModalOpen}
              selectedValueLabel={selectedValueLabel}
              placeholder={buttonPlaceholder}
              label={buttonLabel}
              isWhite={isWhite}
            />
          </button>
          <SelectModal
            isDropDownOpen={isModalOpen}
            handleCloseModal={handleCloseModal}
            modalFooter={modalFooter}
            header={modalHeader}
            className={`md:!max-w-[25rem] ${ modalClassName }`}
          >
            {isAsync ? (
              <AsyncSelectButton handleOnSelectChange={handleOnSelectChange} {...props} />
            ) : (
              <SyncSelectButton
                handleOnSelectChange={handleOnSelectChange}
                numberOfOptions={numberOfOptions}
                {...props}
              />
            )}
          </SelectModal>
        </>
      ) : (
        <DropdownBox
          dropDownClassName={`w-full ${ dropDownClassName }`}
          buttonClassName={`${ buttonLocalClass } ${ buttonThemeClass } ${ buttonClassName }`}
          wrapperClassName={dropDownWrapperClassName}
          cssTransitionProps={{ unmountOnExit: true }}
          buttonChildren={
            // @ts-ignore
            <SelectButton
              selectedValueLabel={selectedValueLabel}
              placeholder={buttonPlaceholder}
              label={buttonLabel}
              isWhite={isWhite}
            />
          }
          hasCloseButton={false}
          placement="bottom-start"
          isWhite={isWhite}
        >
          {(handleClose: VoidFunctionT) =>
            isAsync ? (
              <AsyncSelectButton
                handleOnSelectChange={(selectedValue) => handleOnSelectChange(selectedValue, handleClose)}
                isWhite={isWhite}
                {...props}
              />
            ) : (
              <SyncSelectButton
                handleOnSelectChange={(selectedValue) => handleOnSelectChange(selectedValue, handleClose)}
                numberOfOptions={numberOfOptions}
                isWhite={isWhite}
                {...props}
              />
            )
          }
        </DropdownBox>
      )}
    </section>
  );
};

export default CustomSelect;
