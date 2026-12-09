import { useEffect, useState } from "react";
import { FiBell } from "react-icons/fi";
import { shallowEqual } from "react-redux";
import { useAppSelector } from "redux/store";
import { isNotificationRead } from "utils/helpers";
import { useAccount } from "wagmi";

const NotificationsButtonIcon = () => {
  const { address } = useAccount();
  const [hasNewNotifications, setHasNewNotifications] = useState<boolean>(false);

  const { notifications } = useAppSelector((state) => {
    const { appNotification } = state.webAppReducer;
    return {
      notifications: appNotification.notifications,
    };
  }, shallowEqual);

  const unreadNotifications = notifications.filter((notification) => {
    if (!isNotificationRead(notification, String(address))) {
      return true;
    } else {
      return false;
    }
  });

  useEffect(() => {
    setHasNewNotifications(unreadNotifications.length > 0);
  }, [unreadNotifications.length, notifications.length]);

  return (
    <div className="relative rounded-full bg-[#F4F4F4] p-2">
      <FiBell className="w-4 h-4 mx-auto md:h-5 md:w-5" />
      {hasNewNotifications && (
        <div className="absolute right-1 top-1 h-2 w-2 rounded-full border border-white/80 bg-danger md:right-0 md:top-0" />
      )}
    </div>
  );
};

export default NotificationsButtonIcon;
