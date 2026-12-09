import { useState } from "react";
import CopyToClipboard from "react-copy-to-clipboard";
import { FiCheckCircle, FiCopy } from "react-icons/fi";
import { boulder } from "styles/colors";

import InfoModal from "./Modals/InfoModal";

interface PropsI {
  children?: React.ReactNode;
  copyText: string;
  className?: string;
  hasPortal?: boolean;
  iconColor?: string;
}

const CopyButton = ({ children, copyText, className = "", hasPortal, iconColor = boulder }: PropsI) => {
  const [linkCopied, setLinkCopied] = useState<boolean>(false);

  const copyToClipboard = () => {
    setLinkCopied(!linkCopied);

    setTimeout(() => {
      setLinkCopied(false);
    }, 1000);
  };

  let renderBody: React.ReactNode;
  if (children) renderBody = children;
  else renderBody = linkCopied ? <FiCheckCircle size={20} color={iconColor} /> : <FiCopy size={20} color={iconColor} />;

  return (
    <InfoModal
      text="Copy Link"
      textClassName="whitespace-nowrap"
      toolTipClassName={`!cursor-pointer ${ className }`}
      modalClassName="!w-fit z-1002]"
      hasPortal={hasPortal}
    >
      {/* @ts-ignore */}
      <CopyToClipboard text={copyText} onCopy={copyToClipboard}>
          {renderBody}
      </CopyToClipboard>
    </InfoModal>
  );
};

export default CopyButton;
