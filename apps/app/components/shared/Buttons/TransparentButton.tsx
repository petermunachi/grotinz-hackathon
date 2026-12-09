import { ButtonHTMLAttributes } from "react";
import styled from "styled-components";

import transparentButtonCss from "../StyledComponents";

interface ButtonI {
  isDisabled?: boolean;
}

const SCTransparentButton = styled.button<ButtonI>`
  ${ transparentButtonCss }
  opacity: ${ (props) => (props.isDisabled ? 0.2 : 1) };
  cursor: ${ (props) => (props.isDisabled ? "default" : "pointer") };
`;

interface PropsI extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

const TransparentButton = (props: PropsI) => {
  const { children, className = "h-12", disabled, type = "button", ...rest } = props;

  return (
    <SCTransparentButton type={type} className={className} isDisabled={disabled} disabled={disabled} {...rest}>
      {children}
    </SCTransparentButton>
  );
};

export default TransparentButton;
