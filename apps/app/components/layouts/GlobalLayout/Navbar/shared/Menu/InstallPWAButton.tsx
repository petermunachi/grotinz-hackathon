import React from "react";

import BorderButton from "components/shared/Buttons/BorderButton";

interface PropsI {
  children: React.ReactNode;
  onClick: () => void;
}

const InstallPWAButton = ({ children, onClick }: PropsI) => {
  return (
    <div className="my-4 px-4">
      <hr className="my-6 border-coolBlue" />
      <BorderButton
        className="text-sm w-full h-12"
        onClick={onClick}
      >
        {children}
      </BorderButton>
    </div>
  );
};

export default InstallPWAButton;
