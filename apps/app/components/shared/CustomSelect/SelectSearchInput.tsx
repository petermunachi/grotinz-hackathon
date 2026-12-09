import { BiSearch } from "react-icons/bi";
import { components, InputProps } from "react-select";
import { fadeWhite } from "styles/colors";

const Input = (props: InputProps) => {
  return (
    <div className="h-full w-full" onClick={(e) => e.stopPropagation()}>
      <BiSearch size={20} color={fadeWhite} className="absolute left-3 top-1/2 h-8 -translate-y-1/2" />
      <components.Input {...props} placeholder="Search..." inputClassName="py-0 !pr-6 !pl-10 h-full" />
    </div>
  );
};

export default Input;
