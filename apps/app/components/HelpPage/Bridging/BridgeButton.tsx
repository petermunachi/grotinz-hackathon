import React, { useState } from "react";
import { Trans, useLingui } from "@lingui/react/macro";

import GeneralModal from "components/shared/Modals/GeneralModal";

import HelpPageButton from "../shared/HelpPageButton";

import BridgeButtonModal from "./BridgeModal";

const BridgeButton = () => {
  const [isShowModal, setIsShowModal] = useState<boolean>(false);
  const {t} = useLingui();

  return (
    <>
      <HelpPageButton onClick={() => setIsShowModal(true)}>
        <Trans>Bridge to Polygon</Trans>
      </HelpPageButton>
      <GeneralModal
        isOpen={isShowModal}
        setIsOpen={setIsShowModal}
        className="md:w-[25rem] md:!max-w-[30rem] md:transition-all md:duration-1000"
        bodyClassName="!mt-2"
        header={t`Bridge to Polygon`}
      >
        <BridgeButtonModal />
      </GeneralModal>
    </>
  );
};

export default BridgeButton;
