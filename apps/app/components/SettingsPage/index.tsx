import { useEffect } from "react";
// import { MdNotifications, MdNotificationsOff } from "react-icons/md";
import { RiMapPinTimeLine } from "react-icons/ri";
import { Trans } from "@lingui/react/macro";
// import useAutoSubscribeNotification, { NotificationActionEnum } from "hooks/useAutoSubscribeNotification";
import UseNotification from "hooks/useNotification";
import { isCorrectNetwork } from "utils/helpers";
import { useAccount } from "wagmi";

import TimeZoneSwitcher from "components/SettingsPage/TimeZoneSwitcher";
import SectionDropdown from "components/shared/SectionDropdown";
// import ToggleButton from "components/shared/ToggleButton";


const SettingsPage = () => {
  const { address, chainId } = useAccount();

  // const [isNotificationActive, setIsNotificationActive] = useState<boolean>(false);

  // const { handleSubscription } = useAutoSubscribeNotification();
  const { isUserSubscribed } = UseNotification();

  useEffect(() => {
    (async () => {
      const isSubscribed = await isUserSubscribed();
      if (isSubscribed) {
        // setIsNotificationActive(isSubscribed);
      }
    })();
  }, [address]);

  const isRightNetwork = isCorrectNetwork(chainId);

  // const toggleNotificationSubscription = async (value: boolean) => {
  //   setIsNotificationActive(value);

  //   const type = value ? NotificationActionEnum.SUBSCRIBE : NotificationActionEnum.UNSUBSCRIBE;
  //   await handleSubscription(type);

  // };

  return (
    <div className="max-w-2xl mx-auto">
      <header className="mb-12 pt-6 text-center">
        <h1 className="text-3xl font-bold text-white transition-all md:text-4xl"><Trans>Settings</Trans></h1>
      </header>
      {/* INFO:  SectionDropdown was added because in the future there is a possibility of using it fully here*/}
      <SectionDropdown
        isOpen
        contentClassName="space-y-6"
      >
        <ul>
          <li className="flex flex-wrap justify-between items-center gap-4 lg:h-12">
            <div className="flex items-center gap-3">
              <RiMapPinTimeLine size={24} />
              <h6 className="text-xl font-medium">
                <Trans>Time Zone</Trans>
              </h6>
            </div>
            <TimeZoneSwitcher />
          </li>
          {address && isRightNetwork && (
            <>
              {/* <hr className="my-6 border-coolBlue" />
              <li className="flex flex-wrap justify-between items-center gap-4 lg:h-12">
                <div className="flex items-center gap-3">
                  {
                    isNotificationActive ?
                      <MdNotifications size={24} /> :
                      <MdNotificationsOff size={24} />
                  }
                  <h6 className="text-xl font-medium">
                    <Trans>Get Notifications</Trans>
                  </h6>
                </div>
                <ToggleButton
                  isActive={isNotificationActive}
                  setIsActive={toggleNotificationSubscription}
                />
              </li> */}
            </>
          )}
        </ul>
      </SectionDropdown>
    </div>
  );
};

export default SettingsPage;
