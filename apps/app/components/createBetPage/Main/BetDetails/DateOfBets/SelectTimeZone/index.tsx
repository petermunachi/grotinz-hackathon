import { useMemo } from "react";
import { useLingui } from "@lingui/react/macro";
import { useFormikContext } from "formik";
import { allTimeZones } from "utils/helpers";

import CustomSelect from "components/shared/CustomSelect";
import Input from "components/shared/CustomSelect/SelectSearchInput";
import allGroupedTimeZones from "components/shared/TimeZoneComponents/allGroupedTimeZones";
import Option from "components/shared/TimeZoneComponents/SelectTimeZoneOption";
import TimeZoneLabel from "components/shared/TimeZoneComponents/TimeZoneLabel";

import { FormValuesI } from "../..";

import customStyle from "./customStyle";

const SelectTimeZone = () => {
  const formik = useFormikContext<FormValuesI>();
  const selectedTimeZone = formik?.values?.selectedTimeZone;
  const { countryCode, countryName, name, mainCities } = selectedTimeZone || {};
  const {t} = useLingui();

  const handleOnChange = (newValue: any) => {
    const newTimeZone = allTimeZones.find(({ name }) => name === newValue?.name);
    if (newTimeZone) formik.setFieldValue("selectedTimeZone", newTimeZone);
  };

  const betTimeZone = useMemo(() => {
    if (selectedTimeZone && name && countryCode && countryName && mainCities?.length > 0) {
      return {
        value: [name, countryName, ...mainCities].join(", "),
        countryCode,
        countryName,
        label: <TimeZoneLabel countryCode={countryCode} countryName={countryName} name={name} label={mainCities[0]} />,
        name,
      };
    }
  }, [name, countryCode, countryName]);

  return (
    <CustomSelect
      name="vf-creation-time-zone-select"
      styles={customStyle}
      components={{
        Input: Input,
        Option: Option,
      }}
      value={betTimeZone}
      isSearchable
      options={allGroupedTimeZones}
      modalHeader={t`Select Time Zone`}
      handleOnChange={handleOnChange}
      buttonLabel={
        <TimeZoneLabel countryCode={countryCode} countryName={countryName} name={name} label={mainCities[0]} />
      }
      dropDownClassName="h-96 !bg-brightGray"
      buttonClassName="!w-full !bg-brightGray !border-none !text-white"
    />
  );
};

export default SelectTimeZone;
