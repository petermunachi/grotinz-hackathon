import { useLingui } from "@lingui/react/macro";

import VideoEmbed from "components/shared/VideoEmbed";

import SectionDropdown from "../shared/SectionDropdown";

import { DropdownPropsI } from ".";

const VFCreationTutorial = ({ handleToggle, isOpen }: DropdownPropsI) => {
  const {t} = useLingui();
  return (
    <SectionDropdown
      title={t`Launch your own bet`}
      hashtag="creativityunleashed"
      isOpen={isOpen}
      handleToggle={handleToggle}
    >
      <VideoEmbed
        src="https://www.youtube.com/embed/wxANvWPpi2I"
        isStop={!isOpen}
        className="mx-auto max-w-[50rem]"
      />
    </SectionDropdown>
  );
};

export default VFCreationTutorial;
