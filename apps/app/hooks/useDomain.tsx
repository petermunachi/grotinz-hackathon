import { useEffect, useState } from "react";

const useDomain = () => {
  const [domain, setDomain] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setDomain(window.location.hostname);
    }
  }, []);

  return { domain };
};

export default useDomain;
