import { useCallback } from "react";
import { shallowEqual } from "react-redux";
import { toast } from "react-toastify";
import axios from "axios";
import { useAppDispatch, useAppSelector } from "redux/store";
import notify from "utils/notify";
import { ActivityType, SubscriptionI } from "utils/types.type";
import { useAccount } from "wagmi";

import { webAppReducerActions } from "components/ducks";

const UseNotification = () => {
  const { address } = useAccount();

  const { pageNumber, limit, notifications } = useAppSelector((state) => {
    const { appNotification } = state.webAppReducer;
    return {
      pageNumber: appNotification.pageNumber,
      limit: appNotification.limit,
      notifications: appNotification.notifications,
    };
  }, shallowEqual);

  const dispatch = useAppDispatch();

  const unsubscribeUser = async (sub: SubscriptionI) => {
    try {
      if (!address) return;

      await axios.post(`${ process.env.NEXT_NOTIFICATION_API_HOST }/api/unsubscribe`, {
        subscription: sub,
        account: address,
      });
    } catch (error) {
      notify(error);
    }
  };

  const fetchNotification = useCallback(async () => {
    try {
      if (!address) return;
      const res = await axios.get(`
        ${ process.env.NEXT_NOTIFICATION_API_HOST }/api/fetch-notification?pageNum=${ pageNumber }&limit=${ limit }&account=${ address }
      `);

      if (res.status === 200 && res.data?.notifications && res.data?.notifications.length > 0) {
        dispatch(webAppReducerActions.setInitNotificationResponse(res.data?.notifications));
      }
    } catch (error) {
      notify(error);
    }
  }, [address]);

  const isUserSubscribed = async () => {
    try {
      const res = await axios.get(`
        ${ process.env.NEXT_NOTIFICATION_API_HOST }/api/is-subscribed?account=${ address }
      `);

      if (res.status === 200) {
        if (res.data?.user) return true;
        else return false;
      }
      else return false;
    } catch (error) {
      notify(error);
    }
  };

  const updateNotificationReadStatus = async (notificationIds: number[]) => {
    try {
      if (!address || notificationIds.length === 0) return;
      const res = await axios.post(`${ process.env.NEXT_NOTIFICATION_API_HOST }/api/update-notification-status`, {
        notificationIds,
        account: address,
      });

      notify(res);
      if (res.status === 200 && res.data?.data && res.data?.data.length > 0) {
      }
    } catch (error) {
      notify(error);
    }
  };

  const handleCloseNotificationModal = async () => {
    const unreadNotification = notifications
      .filter((notification) => {
        if (notification.isRead) {
          if (
            notification.activityType === ActivityType.IS_NEW_VIRTUALFLOOR ||
            notification.activityType === ActivityType.IS_POOL_SIZE
          ) {
            const isReadByAccount = notification.readUsers.split(",").indexOf(String(address)) !== -1;

            if (!isReadByAccount) return true;
            else return false;
          } else return true;
        } else return true;
      })
      .map((notification) => Number(notification.id));

    await updateNotificationReadStatus(unreadNotification);
    dispatch(webAppReducerActions.resetNotificationResponse(address));

    await fetchNotification();
  };

  const sendNotification = async () => {
    const request = await axios.post(`${ process.env.NEXT_NOTIFICATION_API_HOST }/api/push-notification`);
    if (request.data.status === "success") {
      toast.success("Notification triggered");
    }
  };

  return {
    sendNotification,
    unsubscribeUser,
    isUserSubscribed,
    fetchNotification,
    updateNotificationReadStatus,
    handleCloseNotificationModal,
  };
};

export default UseNotification;
