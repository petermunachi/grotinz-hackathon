import { useEffect } from "react";
import { useRouter } from "next/router";

/**
 * Hook to handle browser back button navigation
 * Listens to popstate events and forces Next.js router to update
 * This ensures that when the user clicks the back button, the page
 * content updates instead of remaining static
 */
const usePopStateListener = () => {
  const router = useRouter();

  useEffect(() => {
    const handlePopState = () => {
      // Get current URL from browser
      const currentPath = window.location.pathname + window.location.hash;
      
      // Force Next.js router to process the route change
      // Using replace instead of push to avoid adding to history
      router.replace(currentPath).catch(() => {
        // Silently catch errors (e.g., if route doesn't exist)
      });
    };

    window.addEventListener("popstate", handlePopState);
    
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [router]);
};

export default usePopStateListener;
