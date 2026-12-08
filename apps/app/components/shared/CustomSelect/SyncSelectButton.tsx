import React, { useEffect, useState } from "react";
import Select, { createFilter, GroupBase, OptionsOrGroups, Props as SelectI } from "react-select";

import defaultDarkThemeStyle from "./defaultDarkThemeStyle";
import defaultWhiteThemeStyle from "./defaultWhiteThemeStyle";

interface PropsI extends SelectI {
  handleOnSelectChange: (newValue: any) => void;
  numberOfOptions: number;
  isWhite?: boolean;
}

const SyncSelectButton = ({
  handleOnSelectChange,
  numberOfOptions,
  options,
  isWhite,
  ...props
}: PropsI) => {
  const isHeavy = numberOfOptions > 30;
  const [isLoading, setIsLoading] = useState<boolean>(isHeavy);
  const [localOptions, setLocalOptions] = useState<OptionsOrGroups<unknown, GroupBase<unknown>> | undefined>(
    isHeavy ? [] : options
  );

  useEffect(() => {
    if (options?.length && options?.length > 0 && isHeavy) {
      setLocalOptions(options);
    }
  }, [options]);

  useEffect(() => {
    if (localOptions?.length && localOptions?.length > 0 && isLoading) {
      setIsLoading(false);
    }
  }, [localOptions]);

  let selectValue = {};
  if (props?.value) selectValue = { value: props?.value };
  else if (props?.defaultValue) {
    selectValue = { defaultValue: props?.defaultValue };
  }

  let defaultStyle;
  if (isWhite) defaultStyle = defaultWhiteThemeStyle;
  else defaultStyle = defaultDarkThemeStyle;

  return (
    <Select
      {...props}
      name="select-button"
      styles={{ ...defaultStyle, ...props.styles }}
      components={{
        DropdownIndicator: () => <></>,
        IndicatorSeparator: () => <></>,
        ...props.components,
      }}
      isLoading={isLoading}
      onChange={handleOnSelectChange}
      options={localOptions}
      menuPlacement="bottom"
      menuIsOpen
      autoFocus
      backspaceRemovesValue={false}
      controlShouldRenderValue={false}
      hideSelectedOptions={false}
      isClearable={false}
      tabSelectsValue={false}
      placeholder={false}
      filterOption={createFilter({
        ignoreAccents: false,
      })}
      {...selectValue}
    />
  );
};

export default SyncSelectButton;
