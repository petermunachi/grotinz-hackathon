import { Trans } from "@lingui/react/macro";
import useResponsive from "hooks/useResponsive";

const PWADesktopInfo = () => {
  const { isMobile } = useResponsive();

  if (!isMobile) {
    return (
      <p className="text-md md:text-md pt-3 opacity-70">
        <Trans>
          <b>Note: </b> Open your browser to connect your favourite wallet.
        </Trans>
      </p>
    );
  }
  return null;
};

export default PWADesktopInfo;
