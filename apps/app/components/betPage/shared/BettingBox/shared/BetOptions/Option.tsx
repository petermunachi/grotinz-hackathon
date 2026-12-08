import { useEffect, useRef } from "react";
import { OptionProps } from "react-select";
import { components } from "react-select";

const Option = (props: OptionProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (props.isSelected) {
      ref.current?.scrollIntoView({
        block: "nearest",
        inline: "start",
      });
    }
  }, [props.isSelected]);

  // @ts-ignore
  return <components.Option {...props} innerRef={ref} />;
};
export default Option;
