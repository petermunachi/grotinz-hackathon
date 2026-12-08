import React from "react";
import { FiExternalLink } from "react-icons/fi";
import { toast, TypeOptions } from "react-toastify";
import networkConfig from "config/networkConfig";
import { lav2 } from "styles/colors";
import { CHAINS } from "utils/chains";

interface PropsI {
  msg: string;
  hash: string;
  type?: TypeOptions;
}

const toastWithHashLink = ({ msg, hash, type = "success" }: PropsI) => {
  const message = (
    <div>
      {msg}
      <br />
      <a
        href={`${ CHAINS[networkConfig.networkId].blockExplorerUrls }/tx/${ hash }`}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2 text-lav2"
      >
        Transaction
        <FiExternalLink color={lav2} size={15} />
      </a>
    </div>
  );

  toast(message, {
    type,
    position: "top-right",
    autoClose: false,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    closeButton: true,
  });
};

export default toastWithHashLink;
