import { useEffect, useRef } from "react";
import { components, OptionProps } from "react-select";

import TimeZoneLabel from "components/shared/TimeZoneComponents/TimeZoneLabel";

interface DataI {
  countryCode: string;
  countryName: string;
  name: string;
  label: string;
}

const Option = (props: OptionProps) => {
  const { countryCode, countryName, name, label } = (props?.data as DataI) || {};
  const ref = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { onMouseMove, onMouseOver, ...rest } = props.innerProps;
  const newProps = { ...props, innerProps: rest };

  useEffect(() => {
    if (props.isSelected) {
      setTimeout(() => {
        ref.current?.scrollIntoView({
          block: "nearest",
          inline: "start",
        });
      }, 100);
    }
  }, [props.isSelected]);

  return (
    <components.Option
      {...newProps}
      // @ts-ignore
      innerRef={ref}
      className={props.isSelected ? "bg-comet" : ""}
    >
      {countryCode && countryName && name && label ? (
        <TimeZoneLabel countryCode={countryCode} countryName={countryName} name={name} label={label} />
      ) : (
        ""
      )}
    </components.Option>
  );
};

export default Option;
