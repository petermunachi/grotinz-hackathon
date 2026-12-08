import { useLingui } from "@lingui/react/macro";

import VideoEmbed from "components/shared/VideoEmbed";

import SectionDropdown from "../shared/SectionDropdown";

import { DropdownPropsI } from ".";

const PlayersTutorial = ({ isOpen, handleToggle }: DropdownPropsI) => {
  const {t} = useLingui();
  return (
    <SectionDropdown
      title={t`Making the bet`}
      hashtag="moneywhereyourmouthis"
      isOpen={isOpen}
      handleToggle={handleToggle}
    >
      <VideoEmbed
        src="https://www.youtube.com/embed/iKVBlh9964A"
        isStop={!isOpen}
        className="mx-auto max-w-[50rem]"
      />
    </SectionDropdown>
  );
};

export default PlayersTutorial;
