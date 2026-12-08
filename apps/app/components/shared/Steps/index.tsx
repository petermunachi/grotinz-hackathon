import * as S from "./StyledComponents";

interface StepI {
  title: string;
  isFailed?: boolean;
  isEmpty?: boolean;
}

interface StepPropsI {
  isActive: boolean;
  step: StepI;
}

const Step = ({ isActive, step }: StepPropsI) => {
  const { title, isEmpty, isFailed } = step;

  return (
    <S.StepContainer isActive={isActive}>
      <S.Circle isActive={isActive} isEmpty={isEmpty} isFailed={isFailed}></S.Circle>
      <p
        className="absolute -bottom-8 left-1/2 -translate-y-1/2 -translate-x-1/2
                 text-deepGray whitespace-nowrap"
      >
        {title}
      </p>
    </S.StepContainer>
  );
};

interface PropsI {
  currentStep: number;
  steps: StepI[];
}

const Steps = ({ currentStep, steps }: PropsI) => {
  return (
    <ul className="relative [counter-reset:step] z-1 my-4 md:my-5 flex">
      {steps?.length > 0
        ? steps.map((step, i) => (
          <Step
            key={i}
            isActive={currentStep >= i + 1}
            step={step}
          />
        ))
        : ""}
    </ul>
  );
};

export default Steps;
