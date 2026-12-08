import { ReactElement } from "react";
import { BetSectionsEnum } from "utils/types.type";

import SectionHeader from "./SectionHeader";

interface PropsI {
  selectedSection: BetSectionsEnum;
  setSelectedSection: React.Dispatch<React.SetStateAction<BetSectionsEnum>>;
}

const sections: BetSectionsEnum[] = [
  BetSectionsEnum.BET,
  BetSectionsEnum.SOCIAL,
  BetSectionsEnum.SUMMARY,
  BetSectionsEnum.SOURCES,
];

const SectionsHeader = ({ selectedSection, setSelectedSection }: PropsI): ReactElement => {
  return (
    <nav className="mb-2 overflow-hidden">
      <ul className="flex w-full items-center justify-between overflow-hidden text-base">
        {sections.map((section) => (
          <SectionsHeader.Header
            key={section}
            section={section}
            isSelected={selectedSection === section}
            handleSetSelection={() => setSelectedSection(section)}
          />
        ))}
      </ul>
    </nav>
  );
};

SectionsHeader.Header = SectionHeader;

export default SectionsHeader;
