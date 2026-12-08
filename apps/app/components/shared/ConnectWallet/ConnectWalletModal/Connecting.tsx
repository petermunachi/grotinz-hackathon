import React, { ReactElement } from "react";
import { SpinnerDotted } from "spinners-react";
import { darkGray } from "styles/colors";

const Connecting = (): ReactElement => {
  return <SpinnerDotted size={40} color={darkGray} thickness={150} enabled className="m-auto my-16" />;
};

export default Connecting;
