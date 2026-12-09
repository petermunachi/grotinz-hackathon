import React, { ButtonHTMLAttributes } from "react";

import BorderButton from "components/shared/Buttons/BorderButton";

const HelpPageButton = ({ children, className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) => {
  return (
    <BorderButton
      role="button"
      className={`h-12 w-full !border-2 !border-solid
                 !border-coolBlue !text-base !outline !outline-coolBlue text-white ${ className }`}
      {...rest}
    >
      {children}
    </BorderButton>
  );
};

export default HelpPageButton;
