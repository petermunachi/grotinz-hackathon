import { useMemo } from "react";
import { useAppDispatch, useAppSelector } from "redux/store";
import { allTimeZones } from "utils/helpers";

import { webAppReducerActions } from "components/ducks";
import CustomSelect from "components/shared/CustomSelect";
import Input from "components/shared/CustomSelect/SelectSearchInput";
import allGroupedTimeZones from "components/shared/TimeZoneComponents/allGroupedTimeZones";
import Option from "components/shared/TimeZoneComponents/SelectTimeZoneOption";
import TimeZoneLabel from "components/shared/TimeZoneComponents/TimeZoneLabel";

import customStyles from "./customStyle";

interface PropsI {
  handleOnClick?: () => void;
}

const TimeZoneSwitcher = ({ handleOnClick = () => "" }: PropsI) => {
  const { countryCode, countryName, name, mainCities } = useAppSelector((state) => {
    const { countryCode, countryName, name, mainCities } = state.webAppReducer.selectedGlobalTimeZone;
    return { countryCode, countryName, name, mainCities };
  });

  const dispatch = useAppDispatch();

  const handleOnChange = (newValue: any) => {
    const newTimeZone = allTimeZones.find(({ name }) => name === newValue?.name);

    if (newTimeZone) {
      dispatch(webAppReducerActions.setGlobalTimeZone(newTimeZone));
      handleOnClick();
    }
  };

  const defaultTimeZone = useMemo(() => {
    if (countryCode && countryName && name && mainCities) {
      return {
        value: [name, countryName, ...mainCities].join(", "),
        countryCode,
        countryName,
        label: <TimeZoneLabel countryCode={countryCode} countryName={countryName} name={name} label={mainCities[0]} />,
        name,
      };
    }
  }, [countryCode, countryName, name, mainCities]);

  return (
    <CustomSelect
      name="navbar-time-zone-select"
      styles={customStyles}
      components={{
        Input: Input,
        Option: Option,
      }}
      defaultValue={defaultTimeZone}
      options={allGroupedTimeZones}
      modalHeader="Select Time Zone"
      handleOnChange={handleOnChange}
      buttonLabel={
        <TimeZoneLabel countryCode={countryCode} countryName={countryName} name={name} label={mainCities[0]} />
      }
      wrapperClassName="w-full md:!w-80"
      buttonClassName="w-full md:!w-80"
      modalClassName="h-[70%]"
      isSearchable
      isModal
    />
  );
};

export default TimeZoneSwitcher;
