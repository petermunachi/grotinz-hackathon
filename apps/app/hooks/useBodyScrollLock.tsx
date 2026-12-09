import { useEffect } from "react";

const useBodyScrollDisable = (isDisabled: boolean, ...rest: boolean[]) => {
  useEffect(() => {
    if (rest) {
      document.body.classList.toggle(
        "overflow-hidden",
        [isDisabled, ...rest].some((arr) => arr)
      );
    } else document.body.classList.toggle("overflow-hidden", isDisabled);

    return () => {
      document.body.classList.toggle("overflow-hidden", false);
    };
  }, [isDisabled, ...rest]);
};

export default useBodyScrollDisable;
