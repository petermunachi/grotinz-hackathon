import { ReactElement } from "react";
import { BetSectionsEnum } from "utils/types.type";

interface SectionPropsI {
  section: BetSectionsEnum;
  handleSetSelection: () => void;
  isSelected: boolean;
}

const Section = ({ section, handleSetSelection, isSelected }: SectionPropsI): ReactElement => {
  return (
    <li className="list-style-none">
      <button
        type="button"
        onClick={handleSetSelection}
        className={`box-border border-b-2 border-solid border-b-transparent px-2 py-4 text-center
                    uppercase text-deepGray transition-all mobile:px-4
         ${ isSelected ? "!border-b-coolBlue text-coolBlue" : "" }`}
      >
        {section}
      </button>
    </li>
  );
};

export default Section;
