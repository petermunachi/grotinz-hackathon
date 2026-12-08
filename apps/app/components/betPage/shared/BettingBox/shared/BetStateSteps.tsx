import Steps from "components/shared/Steps";

interface PropsI {
  currentStep: number;
  resultInputFailed?: boolean;
  isAdminInputFalse?: boolean;
}

const BetStateSteps = ({ currentStep, resultInputFailed, isAdminInputFalse }: PropsI) => {
  const steps = [
    {
      title: "Betting closed",
    },
    {
      title: "Result input",
      isFailed: resultInputFailed,
    },
    {
      title: "Admin input",
      isEmpty: isAdminInputFalse,
    },
    {
      title: "Resolved",
    },
  ];

  return (
    <section className="mt-8 w-full max-w-[30rem] md:mt-0">
      <Steps currentStep={currentStep} steps={steps} />
    </section>
  );
};

export default BetStateSteps;
