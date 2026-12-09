import React, { useEffect, useState } from "react";
import { useLingui } from "@lingui/react/macro";
import { AddToCalendarButton } from "add-to-calendar-button-react";
import moment from "moment";
import { useAppSelector } from "redux/store";

const dateFormat = "YYYY-MM-DD";
const timeFormat = "HH:mm";

type NewMarketBetReminderProps = {
  tResultSetMin?: number | null;
  description: string;
  intId: string;
};

const NewMarketBetReminder: React.FC<NewMarketBetReminderProps> = ({
  tResultSetMin,
  description,
  intId,
}) => {
  const globalTimeZoneName = useAppSelector(
    (state) => state.webAppReducer?.selectedGlobalTimeZone?.name
  );
  const [reminderVfLink, setReminderVfLink] = useState<string>("");
  const { t } = useLingui();

  useEffect(() => {
    if (typeof window !== "undefined" && intId) {
      setReminderVfLink(`${window.location.origin}/m/${intId}`);
    }
  }, [intId]);

  const date = (tResultSetMin && moment.unix(+tResultSetMin)) || moment();

  if (!intId) {
    return null;
  }

  return (
    <AddToCalendarButton
      name={t`[Reminder] Set Market Reminder`}
      label={t`Set Reminder`}
      startDate={date.format(dateFormat)}
      startTime={date.format(timeFormat)}
      endDate={date.format(dateFormat)}
      endTime={date.format(timeFormat)}
      timeZone={globalTimeZoneName}
      description={`MARKET DESCRIPTION - ${description}
         MARKET LINK - ${reminderVfLink}`}
      options={["Apple", "Google", "Microsoft365", "MicrosoftTeams", "Yahoo", "Outlook.com"]}
      lightMode="light"
      styleLight="--btn-background: #2563EB; --btn-text: #ffffff; --btn-shadow: none; --btn-border-radius: 9999px; font-weight: 600; padding: 0.75rem 1.5rem; width: 100%; --btn-width: 100%; display: block;"
      trigger="click"
      listStyle="overlay"
      size="2"
      hideCheckmark
      hideBackground
      hideBranding
      inline
    />
  );
};

export default NewMarketBetReminder;


