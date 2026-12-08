import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { useAppDispatch } from "redux/store";
import { base64ToUint8Array, isCorrectNetwork } from "utils/helpers";
import notify from "utils/notify";
import { useAccount } from "wagmi";

import { webAppReducerActions } from "components/ducks";

import UseNotification from "./useNotification";

type PermissionResultType = "granted" | "default" | "denied" | "none";

export enum NotificationActionEnum {
  UNSUBSCRIBE = 'UNSUBSCRIBE',
  SUBSCRIBE = 'SUBSCRIBE'
}

const useAutoSubscribeNotification = () => {
  const { fetchNotification, isUserSubscribed } = UseNotification();

  const { address, chainId } = useAccount();

  const isRightNetwork = isCorrectNetwork(chainId);
  const [, setSubscription] = useState<PushSubscription | null>(null);
  const [permissionResult, setPermissionResult] = useState<PermissionResultType>("none");
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  const dispatch = useAppDispatch();

  const askPermission = async () => {
    try {
      const permissionResult = await Notification.requestPermission();
      setPermissionResult(permissionResult as unknown as PermissionResultType);
      if (permissionResult !== "granted") {
        notify("We weren't granted permission.");
      }
    } catch (error) {
      notify(error);
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timer;

    if (permissionResult === "granted") {
      interval = setInterval(() => {
        if (
          //@ts-ignore
          typeof window !== "undefined" &&
          "serviceWorker" in navigator &&
          //@ts-ignore
          window.workbox !== undefined &&
          !registration
        ) {
          // run only in browser
          navigator.serviceWorker.ready.then((reg) => {
            reg.pushManager.getSubscription().then((sub) => {
              if (sub && !(sub.expirationTime && Date.now() > sub.expirationTime - 5 * 60 * 1000)) {
                setSubscription(sub);
              }
            });
            setRegistration(reg);
          });
        }
      }, 3000);
    } else return notify("Permission not granted.");

    return () => clearInterval(interval);
  }, [permissionResult]);


  useEffect(() => {
    const checkSubscription = async () => {
      try {
        if (address && isRightNetwork && registration) {
          const isSubscribed = await isUserSubscribed();

          if (!isSubscribed) {
            return notify("Account not already subscribed");
          }

          const sub = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: base64ToUint8Array(process.env.NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY!),
          });

          await axios.post(`${ process.env.NEXT_NOTIFICATION_API_HOST }/api/subscribe`, {
            subscription: sub,
            address,
          });

          notify("web push subscribed!");
          notify(sub);
        }

      } catch (error) {
        notify(error);
      }
    };

    checkSubscription();
  }, [address, registration, isRightNetwork]);

  useEffect(() => {
    const userNotifications = async () => {
      try {
        if (address) {
          dispatch(webAppReducerActions.setInitalAppNotification(null));
          await fetchNotification();
        }
      } catch (error) {
        notify(error);
      }
    };

    userNotifications();
  }, [address]);

  const handleSubscription = async (notificationAction: NotificationActionEnum) => {
    try {
      if (!address || !isRightNetwork) {
        return notify("Not registration");
      }

      if (
        notificationAction === NotificationActionEnum.SUBSCRIBE &&
        permissionResult !== "granted"
      ) {
        await askPermission();
      }

      let sub = null;

      if (registration) {
        sub = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: base64ToUint8Array(process.env.NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY!),
        });
      }

      if (notificationAction === NotificationActionEnum.SUBSCRIBE) {
        await axios.post(`${ process.env.NEXT_NOTIFICATION_API_HOST }/api/subscribe`, {
          subscription: sub,
          address,
        });
      } else {
        await axios.post(`${ process.env.NEXT_NOTIFICATION_API_HOST }/api/unsubscribe`, {
          address,
        });
      }

    } catch (error) {
      toast.error(`Something went wrong`);
      notify(error);
    }

  };

  return { handleSubscription };
};

export default useAutoSubscribeNotification;
