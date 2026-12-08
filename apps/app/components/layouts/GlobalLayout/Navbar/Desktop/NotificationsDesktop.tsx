import React from "react";
import { shallowEqual } from "react-redux";
import { useLingui } from "@lingui/react/macro";
import UseNotification from "hooks/useNotification";
import { useAppSelector } from "redux/store";

import DropdownBox from "components/shared/DropdownBox";

import NotificationsBody from "../shared/Notifications/NotificationsBody";
import NotificationsButtonIcon from "../shared/Notifications/NotificationsButtonIcon";

const NotificationsDesktop = () => {
  const { handleCloseNotificationModal } = UseNotification();

  const { isModalClose } = useAppSelector((state) => {
    const { appNotification } = state.webAppReducer;
    return {
      isModalClose: appNotification.isModalClose,
    };
  }, shallowEqual);
  const {t} = useLingui();

  return (
    <DropdownBox
      buttonClassName="!p-2 h-full hover:brightness-110 active:brightness-110"
      dropDownClassName={`!pb-0 md:w-80 overflow-x-hidden overflow-y-auto ${ !isModalClose && "hidden" }`}
      buttonChildren={<NotificationsButtonIcon />}
      placement="bottom-end"
      header={t`Alerts`}
      onClose={handleCloseNotificationModal}
    >
      {() => <NotificationsBody />}
    </DropdownBox>
  );
};

export default NotificationsDesktop;
