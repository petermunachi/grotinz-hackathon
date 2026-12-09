import { useEffect, useRef } from "react";

interface PropsI {
  cbFn: () => void;
}

const useOnEnter = ({ cbFn }: PropsI) => {
  const ref = useRef<any>(null);

  const handleOnEnter = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") cbFn();
  };

  useEffect(() => {
    // @ts-ignore
    ref.current?.addEventListener("keypress", handleOnEnter);

    return () => {
      // @ts-ignore
      ref.current?.removeEventListener("keypress", handleOnEnter);
    };
  }, []);

  return { ref };
};

export default useOnEnter;
