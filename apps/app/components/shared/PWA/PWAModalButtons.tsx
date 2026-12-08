import React from "react";
import { Trans } from "@lingui/react/macro";
import useInstallPWA from "hooks/useInstallPWA";
import { useAppDispatch } from "redux/store";

import { webAppReducerActions } from "components/ducks";

import BorderButton from "../Buttons/BorderButton";
import TransparentButton from "../Buttons/TransparentButton";

const PWAModalButtons = () => {
  const dispatch = useAppDispatch();
  const { handleInstallPWA } = useInstallPWA();

  const handleClosePWAModal = () => {
    dispatch(webAppReducerActions.setShowPwaModal(false));
  };

  return (
    <div className="mx-auto mt-12 flex max-w-[26rem] justify-center gap-4">
      <BorderButton
        className="h-10 w-full text-sm"
        onClick={handleInstallPWA}
      >
        <Trans>Install app</Trans>
      </BorderButton>
      <TransparentButton className="w-full" onClick={handleClosePWAModal}>
        <Trans>Continue in browser</Trans>
      </TransparentButton>
    </div>
  );
};

export default PWAModalButtons;
