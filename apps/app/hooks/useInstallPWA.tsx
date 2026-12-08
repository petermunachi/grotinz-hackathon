import { useState } from "react";
import { toast } from "react-toastify";
import { useAppDispatch } from "redux/store";
import notify from "utils/notify";
import { LogType, PWAInstallOutcomeEnum } from "utils/types.type";

import { webAppReducerActions } from "components/ducks";

import useEvent from "./useEvent";

declare global {
  interface Window {
    deferredPrompt: any;
  }
}

const useInstallPWA = () => {
  const dispatch = useAppDispatch();

  const [isPwaInstallable, setIsPwaInstallable] = useState(false);
  const [isPwaDisabled,] = useState(false);

  const handleAddToHomeScreen = (event: any) => {
    if (isPwaDisabled) {
      notify("PWA installation is currently disabled.");
      return;
    }
    // Prevent the mini-infobar from appearing on mobile.
    event.preventDefault();
    notify(`👍, beforeinstallprompt`);
    window.deferredPrompt = event;
    setIsPwaInstallable(true);
  };

  const handleAppInstalled = () => {
    if (isPwaDisabled) {
      notify("PWA installation is currently disabled.");
      return;
    }
    notify(`👍, appinstalled`);
    window.deferredPrompt = null;
  };

  const handleInstallPWA = async () => {
    try {
      if (!window.deferredPrompt) {
        toast.info("Installation not allowed or check if you have Grotinz App already installed");
        return;
      }

      window.deferredPrompt.prompt();
      const { outcome } = await window.deferredPrompt.userChoice;

      if (outcome === PWAInstallOutcomeEnum.ACCEPTED) {
        toast.info("Installing Grotinz App...");
      } else if (outcome === PWAInstallOutcomeEnum.DISMISSED) toast.info("Failed to Install Grotinz App.");
    } catch (error) {
      notify(error, LogType.ERROR);
    } finally {
      dispatch(webAppReducerActions.setShowPwaModal(false));
    }
  };

  useEvent("beforeinstallprompt", handleAddToHomeScreen);
  useEvent("appinstalled", handleAppInstalled);

  return { handleInstallPWA, deferredPrompt: window.deferredPrompt, isPwaInstallable };
};

export default useInstallPWA;
