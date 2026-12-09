import { useEffect, useState } from "react";

// INFO: Will load component when its in view.
// Based on: https://vercel.com/blog/how-we-made-the-vercel-dashboard-twice-as-fast
const useInViewport = (ref: any) => {
  const [isInViewport, setIsInViewport] = useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsLoaded(true);
      }

      setIsInViewport(entry.isIntersecting);
    });

    if (ref.current) observer.observe(ref.current);
  }, [ref]);

  return isInViewport || isLoaded;
};

export default useInViewport;
