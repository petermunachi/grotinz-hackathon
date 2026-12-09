import { TimeZone } from "@vvo/tzdb";
import { allTimeZones } from "utils/helpers";

export interface TimeZoneOptionI {
  label: string;
  value: string;
  countryCode: string;
  countryName: string;
  name: string;
}

export interface TimeZonesI {
  label: string;
  options: TimeZoneOptionI[];
}

const allTimeZoneGroups = allTimeZones.map((timeZone) => timeZone.continentName);
const timeZoneGroups = Array.from(new Set(allTimeZoneGroups));

const allGroupedTimeZones: TimeZonesI[] = timeZoneGroups.map((tzGroup) => ({
  label: tzGroup,
  options: allTimeZones
    .filter((tz: TimeZone) => tz?.continentName === tzGroup)
    .map((tz: TimeZone) => ({
      value: [tz?.name, tz?.countryName, ...tz?.mainCities].join(", "),
      label: tz?.mainCities[0],
      countryCode: tz?.countryCode,
      countryName: tz?.countryName,
      name: tz?.name,
    })),
}));

export default allGroupedTimeZones;
