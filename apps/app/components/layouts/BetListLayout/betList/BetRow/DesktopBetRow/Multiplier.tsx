import { VirtualMarket } from "lib/graph";
import { calculateBeta, decimalNumber } from "utils/helpers";

import * as S from "./StyledComponents";

interface PropsI {
  vf: VirtualMarket;
}

const Multiplier = ({ vf }: PropsI) => {
  const currentBeta = calculateBeta(Number(vf.tOpen), Number(vf.tClose), vf.betaOpen);

  return (
    <>
      <S.Title>
        {decimalNumber(Number(vf.totalSupply))} {vf.paymentToken.symbol}
      </S.Title>
      <S.SubTitle>{decimalNumber(currentBeta)}X</S.SubTitle>
    </>
  );
};

export default Multiplier;
