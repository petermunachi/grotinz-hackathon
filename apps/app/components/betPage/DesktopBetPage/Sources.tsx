import { Trans } from "@lingui/react/macro";

import * as SC from "components/betPage/shared/StyledComponents";

import BetSources from "../shared/BetSources";

import * as S from "./StyledComponents";

const Sources = () => {
  return (
    <SC.BoxWrapper>
      <S.Title>
        <Trans>Sources</Trans>
      </S.Title>
      <BetSources />
    </SC.BoxWrapper>
  );
};

export default Sources;
