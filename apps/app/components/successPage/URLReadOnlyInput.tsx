import React, { useEffect } from "react";
import { coolBlue } from "styles/colors";
import { hexToNumber, isProduction } from "utils/helpers";

import CopyButton from "components/shared/CopyButton";

interface PropsI {
  id: string;
  url: string;
  setUrl: React.Dispatch<React.SetStateAction<string>>;
}

const URLReadOnlyInput = ({ id, url, setUrl }: PropsI) => {
  useEffect(() => {
    if (window) {
      const vmId = id ? id : "";
      const baseUrl = isProduction ? process.env.NEXT_PUBLIC_SHARE_URL : window.location.origin;
      setUrl(`${baseUrl}/m/${hexToNumber(vmId)}`);
    }
  }, [id]);

  return (
    <section className="flex w-full items-center rounded-md bg-brightGray">
      <input readOnly value={url} className="h-12 w-full bg-transparent p-4 pr-0 text-sm text-deepGray" />
      <CopyButton copyText={url} iconColor={coolBlue} className="pl-2 pr-4" />
    </section>
  );
};

export default URLReadOnlyInput;
