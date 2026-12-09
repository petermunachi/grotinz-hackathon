import { AnchorHTMLAttributes } from "react";
import styled from "styled-components";

import transparentButtonCss from "../StyledComponents";

const SCTransparentLink = styled.a`
  ${ transparentButtonCss }
`;

interface PropsI extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: React.ReactNode;
}

const TransparentLink = (props: PropsI) => {
  const { children, className = "h-12", ...rest } = props;

  return (
    <SCTransparentLink className={className} {...rest}>
      {children}
    </SCTransparentLink>
  );
};

export default TransparentLink;
