import { FaChevronDown } from "react-icons/fa";
import { deepGray } from "styles/colors";

import Checkbox from "components/shared/CheckBox/CheckBox";

interface PropsI {
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  onClick: () => void;
  hasCheckBox?: boolean;
  isChecked?: boolean;
  handleToggleCheckbox?: () => void;
}

const FilterBox = ({
  children,
  title,
  isOpen,
  hasCheckBox,
  isChecked,
  handleToggleCheckbox,
  onClick
}: PropsI) => {
  return (
    <li className="relative max-h-full w-full">
      <button type="button" className="flex w-full items-center justify-between px-5 py-4" onClick={onClick}>
        <p className="text-base text-deepGray">{title}</p>

        {hasCheckBox && handleToggleCheckbox ? (
          <div className="flex gap-3">
            <label className="w-fit cursor-pointer">
              <Checkbox
                onChange={handleToggleCheckbox}
                value={Boolean(isChecked)}
                name={title}
                title={title}
                color={'deepGray'}
              />
            </label>
            <FaChevronDown
              color={deepGray}
              size={15}
              className={`flex items-center transition-all ${ isOpen ? "rotate-180" : "rotate-0" }`}
            />
          </div>
        ) : (
          <FaChevronDown
            color={deepGray}
            size={15}
            className={`flex items-center transition-all ${ isOpen ? "rotate-180" : "rotate-0" }`}
          />
        )}
      </button>
      <section
        className={`relative overflow-y-auto bg-quaternary transition-all ${ isOpen ? "max-h-[10rem]" : "max-h-0" }`}
      >
        {children}
      </section>
    </li>
  );
};

export default FilterBox;
