import { SpinnerDotted } from "spinners-react";
import { coolBlue } from "styles/colors";

interface PropsI {
  size?: number;
  className?: string;
}

const Loader = ({ size = 40, className = "" }: PropsI) => {
  return (
    <SpinnerDotted
      size={size}
      color={coolBlue}
      thickness={200}
      enabled
      className={`mx-auto ${ className }`}
    />
  );
};

export default Loader;
