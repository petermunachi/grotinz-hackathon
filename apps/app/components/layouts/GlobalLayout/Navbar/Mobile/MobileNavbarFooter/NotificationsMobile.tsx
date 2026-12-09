import React from "react";
import { shallowEqual } from "react-redux";
import { useLingui } from "@lingui/react/macro";
import UseNotification from "hooks/useNotification";
import { useAppSelector } from "redux/store";

import MobileModal from "components/shared/Modals/MobileModal";

import NotificationsBody from "../../shared/Notifications/NotificationsBody";
import NotificationsButtonIcon from "../../shared/Notifications/NotificationsButtonIcon";

interface PropsI {
  isModalOpen: boolean;
  setIsModalOpen: () => void;
}

const NotificationsMobile = ({ isModalOpen, setIsModalOpen }: PropsI) => {
  const { handleCloseNotificationModal } = UseNotification();
  const {t} = useLingui();

  const { isModalClose } = useAppSelector((state) => {
    const { appNotification } = state.webAppReducer;
    return {
      isModalClose: appNotification.isModalClose,
    };
  }, shallowEqual);

  return (
    <>
      <button type="button" className="relative h-full w-full text-center" onClick={setIsModalOpen}>
        <NotificationsButtonIcon />
      </button>
      {isModalClose && (
        <MobileModal
          header={t`Alerts`}
          isOpen={isModalOpen}
          setIsOpen={setIsModalOpen}
          onClose={handleCloseNotificationModal}
          className="px-0 md:pt-2 pt-5"
          isDark
        >
          <NotificationsBody />
        </MobileModal>
      )}

    </>
  );
};

export default NotificationsMobile;
