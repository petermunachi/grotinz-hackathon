import { shallowEqual } from "react-redux";
import { useLingui } from "@lingui/react/macro";
import { useAppSelector } from "redux/store";
import styled from "styled-components";
import { white } from "styles/colors";
import { calculateBeta, validateAmountPrecision } from "utils/helpers";

import InfoModal from "components/shared/Modals/InfoModal";

const SCInput = styled.input`
  min-width: 1.25rem;
  width: 100%;
  background: transparent;
  border: none;
  outline: none !important;
  color: ${white};
  font-size: 1rem;

  &::-webkit-outer-spin-button,
  ::-webkit-inner-spin-button {
    -webkit-appearance: none;
  }
`;

interface PropsI {
  inputValue: string;
  setInputValue: React.Dispatch<React.SetStateAction<string>>;
}

const InputBet = ({ setInputValue, inputValue }: PropsI) => {
  const { paymentToken, chosenBetVF } = useAppSelector((state) => {
    const { virtualMarket, chosenBet } = state.betPageReducer;
    return { paymentToken: virtualMarket?.paymentToken, chosenBetVF: chosenBet?.virtualMarket };
  }, shallowEqual);
  const {t} = useLingui();

  let beta;
  if (chosenBetVF) {
    beta = calculateBeta(Number(chosenBetVF?.tOpen), Number(chosenBetVF?.tClose), chosenBetVF?.betaOpen);
  }

  const handleInputChange = (e: any) => {
    if (!paymentToken) return;
    const correctInputValue = validateAmountPrecision(e.target.value, paymentToken.decimals);
    const onlyNumbers = correctInputValue.replace(/[^0-9.]/g, '');
    setInputValue(onlyNumbers);
  };

  return (
    <div className="mb-5 flex w-full flex-col items-start justify-between gap-3 md:flex-row md:items-center">
      <label htmlFor="bet-input-amount" className="w-20 text-xl text-deepGray">
        {paymentToken?.symbol}
      </label>
      <div className="relative flex h-14 w-full items-center gap-2 rounded-md bg-tuna p-4">
        <SCInput
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          placeholder="0.0"
          name="bet-input-amount"
          id="bet-input-amount"
        />
        <div className="flex h-full items-center gap-2 bg-tuna">
          <p className="text-sm text-alto">{beta ? beta.toFixed(2) : 0}X</p>
          <InfoModal
            text={t`This is the early betting advantage you have in terms of
                  the relative returns compared to the last bet taking place.
                  The earlier you bet the higher your return (when correct).`}
            modalClassName="min-w-[20rem]"
          />
        </div>
      </div>
    </div>
  );
};

export default InputBet;
