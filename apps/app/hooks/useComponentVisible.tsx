import { useEffect, useRef, useState } from "react";

interface PropsI {
  initialIsVisible?: boolean;
  cbFn?: () => void;
}

const useComponentVisible = ({ initialIsVisible = false, cbFn }: PropsI) => {
  const [isComponentVisible, setIsComponentVisible] = useState(initialIsVisible);
  const ref = useRef<any>(null);

  const handleClickOutside = (event: MouseEvent) => {
    if (ref.current && !ref.current.contains(event.target as Node)) {
      if (cbFn && typeof cbFn === "function") cbFn();
      setIsComponentVisible(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside, true);
    return () => {
      document.removeEventListener("click", handleClickOutside, true);
    };
  }, []);

  return { ref, isComponentVisible, setIsComponentVisible };
};

export default useComponentVisible;
