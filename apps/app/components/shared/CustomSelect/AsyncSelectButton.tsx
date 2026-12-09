import React from "react";
import { createFilter, Props as SelectI } from "react-select";
import AsyncSelect from "react-select/async";

import defaultDarkThemeStyle from "./defaultDarkThemeStyle";
import defaultWhiteThemeStyle from "./defaultWhiteThemeStyle";

interface PropsI extends SelectI {
  handleOnSelectChange: (newValue: any) => void;
  isWhite?: boolean;
}

const AsyncSelectButton = ({ handleOnSelectChange, isWhite, ...props }: PropsI) => {
  let defaultStyle;
  if (isWhite) defaultStyle = defaultWhiteThemeStyle;
  else defaultStyle = defaultDarkThemeStyle;

  return (
    <AsyncSelect
      {...props}
      name="select-button"
      styles={{ ...defaultStyle, ...props.styles }}
      components={{
        DropdownIndicator: () => <></>,
        IndicatorSeparator: () => <></>,
        ...props.components,
      }}
      onChange={handleOnSelectChange}
      menuPlacement="bottom"
      menuIsOpen
      cacheOptions
      defaultOptions
      autoFocus
      backspaceRemovesValue={false}
      controlShouldRenderValue={false}
      hideSelectedOptions={false}
      isClearable={false}
      tabSelectsValue={false}
      placeholder={false}
      filterOption={createFilter({ ignoreAccents: false })}
    />
  );
};

export default AsyncSelectButton;
