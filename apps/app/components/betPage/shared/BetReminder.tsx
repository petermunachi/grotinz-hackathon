import { useEffect, useState } from "react";
import { shallowEqual } from "react-redux";
import { useLingui } from "@lingui/react/macro";
import { AddToCalendarButton } from "add-to-calendar-button-react";
import moment from "moment";
import { useAppSelector } from "redux/store";

const dateFormat = "YYYY-MM-DD";
const timeFormat = "HH:mm";

const BetReminder = () => {
  const globalTimeZoneName = useAppSelector((state) => state.webAppReducer?.selectedGlobalTimeZone?.name);
  const { tResultSetMin, description, intId } = useAppSelector((state) => {
    const vf = state.betPageReducer?.virtualMarket;
    return { tResultSetMin: vf?.tResultSetMin, title: vf?.title, description: vf?.description, intId: vf?.intId };
  }, shallowEqual);

  const [reminderVfLink, setReminderVfLink] = useState<string>("");
  const {t} = useLingui();

  useEffect(() => {
    setReminderVfLink(`${window.location.origin}/m/${intId}`);
  }, []);

  const date = (tResultSetMin && moment.unix(+tResultSetMin)) || moment();

  return (
    <AddToCalendarButton
      name={t`[Reminder] Add to Calendar`}
      label={t`Set Reminder for Result Date`}
      startDate={date.format(dateFormat)}
      startTime={date.format(timeFormat)}
      endDate={date.format(dateFormat)}
      endTime={date.format(timeFormat)}
      timeZone={globalTimeZoneName}
      description={`BET DESCRIPTION - ${description}
         BET LINK - ${reminderVfLink}`}
      options={["Apple", "Google", "Microsoft365", "MicrosoftTeams", "Yahoo", "Outlook.com"]}
      lightMode="light"
      styleLight="--btn-background: transparent; --btn-text: black; --btn-shadow: none; border: 4px solid #BEDAFF; --btn-border-radius: 9999px; font-weight: 300; padding: 0.5rem 0.75rem;"
      trigger="click"
      listStyle="overlay"
      size="2"
      hideCheckmark
      hideBackground
      hideBranding
      debug
      inline
    />
  );
};

export default BetReminder;
