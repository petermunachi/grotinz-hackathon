import { SpinnerDotted } from "spinners-react";

interface PropsI {
  text: string;
}

const PendingLoader = ({ text }: PropsI) => {
  return (
    <section
      className="fixed left-1/2 top-1/2 mb-6 flex h-fit w-fit -translate-x-1/2
      -translate-y-1/2 items-center rounded-md bg-coolBlue px-10 py-5"
    >
      <h3 className="mr-5 text-2xl text-white">{text}</h3>
      <SpinnerDotted size={30} color="white" thickness={200} enabled />
    </section>
  );
};

export default PendingLoader;
