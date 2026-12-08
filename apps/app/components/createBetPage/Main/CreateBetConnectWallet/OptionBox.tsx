import { useMemo } from "react";

interface PropsI {
  iconComponentFn: (className: string) => React.ReactNode;
  name: string;
  onClick: () => void;
}

const OptionBox = ({ iconComponentFn, name, onClick }: PropsI) => {
  const iconComponent = useMemo(() => iconComponentFn("w-8 h-8"), []);

  return (
    <button
      type="button"
      className="hover:outline-solid focus:outline-solid flex h-32 w-48 flex-col items-center justify-center
      rounded-xl border border-solid border-ebonyClay bg-white transition-all hover:outline
       hover:outline-coolBlue focus:outline focus:outline-green"
      onClick={onClick}
    >
      {iconComponent}
      <p className="mt-6 font-bold uppercase">{name}</p>
    </button>
  );
};

export default OptionBox;
