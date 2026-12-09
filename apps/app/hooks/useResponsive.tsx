import { useMediaQuery } from "react-responsive";

interface PropsI {
  handleMediaQueryChange?: (matches: boolean) => void | VoidFunction;
}

const useResponsive = (props?: PropsI) => {
  const { handleMediaQueryChange } = props || {};

  const isMobile = useMediaQuery({ maxWidth: 767.9 }, undefined, handleMediaQueryChange);
  const isLg = useMediaQuery({ maxWidth: 1023.9 }, undefined, handleMediaQueryChange);
  const isXL = useMediaQuery({ maxWidth: 1279.9 }, undefined, handleMediaQueryChange);

  return { isMobile, isXL, isLg };
};

export default useResponsive;
