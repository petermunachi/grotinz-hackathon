import styled from "styled-components";
import { deepGray, white } from "styles/colors";

import { Wrapper as SharedWrapper } from "components/shared/StyledComponents";

export const BoxWrapper = styled(SharedWrapper)`
  background-color: ${ white };
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

export const Title = styled.p`
  font-size: 0.875rem;
  color: ${ deepGray };
  margin-bottom: 0.625rem;
`;
