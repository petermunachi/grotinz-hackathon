import { ButtonHTMLAttributes } from "react";

import BorderButton from "components/shared/Buttons/BorderButton";

interface PropsI extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  isDisabled?: boolean;
}

const FormNextButton = ({ children, isDisabled, className = "", ...props }: PropsI) => {
  return (
    <BorderButton
      type="submit"
      className={`h-12 w-full uppercase text-sm ${ className }`}
      disabled={isDisabled} {...props}
    >
      {children}
    </BorderButton>
  );
};

export default FormNextButton;
