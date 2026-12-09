import React from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { shallowEqual } from "react-redux";
import axios from "axios";
import UseNotification from "hooks/useNotification";
import Link from "next/link";
import { useRouter } from "next/router";
import NProgress from "nprogress";
import { useAppDispatch, useAppSelector } from "redux/store";
import { isNotificationRead } from "utils/helpers";
import notificationIcons from "utils/notificationIcons";
import { useAccount } from "wagmi";

import { setIsBetPageLoading } from "components/betPage/ducks";
import { webAppReducerActions } from "components/ducks";
import Loader from "components/shared/Loader";

const NotificationsBody = () => {
  const router = useRouter();
  const { address } = useAccount();
  const { handleCloseNotificationModal } = UseNotification();

  const { notifications, hasMore, pageNumber, limit } = useAppSelector((state) => {
    const { appNotification } = state.webAppReducer;
    return {
      notifications: appNotification.notifications,
      hasMore: appNotification.hasMore,
      pageNumber: appNotification.pageNumber,
      limit: appNotification.limit,
    };
  }, shallowEqual);

  const dispatch = useAppDispatch();

  const getMoreData = () => {
    const pageNum = pageNumber === 1 ? 2 : pageNumber;
    axios
      .get(
        `${process.env.NEXT_NOTIFICATION_API_HOST}/api/fetch-notification?pageNum=${pageNum}&limit=${limit}&account=${address}`
      )
      .then((res) => {
        if (res.data?.notifications.length > 0) {
          dispatch(webAppReducerActions.setIncreaseNotificationPageNumber(null));
        }
        dispatch(webAppReducerActions.setNotificationResponse(res.data?.notifications));
      });
  };

  const viewNotification = async () => {
    dispatch(webAppReducerActions.setToggleNotificationModal(false));
    dispatch(setIsBetPageLoading(true));
    NProgress.start();
    await handleCloseNotificationModal();
    NProgress.done();
    router.reload();
  };

  return (
    <ul id="notification-container" className="overflow-scroll sm:h-96 sm:max-h-[24rem]">
      <InfiniteScroll
        dataLength={notifications.length}
        next={getMoreData}
        scrollableTarget={"notification-container"}
        hasMore={hasMore}
        loader={<Loader size={30} className="mt-20" />}
        className="pb-4"
      >
        {notifications.map((notification, i) => {
          const { title, description, activityType, vmId } = notification;
          const notificationIcon = notificationIcons[activityType];
          return (
            <Link key={i} href={`/m/${vmId}`}>
              <li
                onClick={() => viewNotification()}
                className="border-b border-white/30"
              >
                <span
                  className={`grid w-full cursor-pointer grid-cols-[1.5rem_1fr] items-center gap-4 overflow-hidden border-b
                                border-brightGray
                                px-4 py-3 text-deepGray transition-all
                                hover:backdrop-brightness-110 ${isNotificationRead(notification, String(address)) ? "" : "bg-white/10"
                    }`}
                >
                  {notificationIcon}
                  <div className="flex flex-col justify-between gap-2 overflow-hidden">
                    <p className="text-xs">{title}</p>
                    <p className="text-xs">{description}</p>
                  </div>
                </span>
              </li>
            </Link>
          );
        })}
      </InfiniteScroll>
    </ul>
  );
};

export default NotificationsBody;
