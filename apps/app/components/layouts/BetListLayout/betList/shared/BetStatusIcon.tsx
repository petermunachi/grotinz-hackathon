import { AiOutlineCheckCircle } from "react-icons/ai";
import { ImHammer2 } from "react-icons/im";
import { IoMdHourglass } from "react-icons/io";
import { useLingui } from "@lingui/react/macro";
import { coolBlue } from "styles/colors";
import { BetStatusEnum } from "utils/types.type";

import ECGIcon from "components/icons/ECGIcon";
import InfoModal from "components/shared/Modals/InfoModal";
import { IndexableI } from "components/shared/Types.type";

interface StatusObjI {
  [key: string]: {
    statusText: string;
    icon: React.ReactNode;
  };
}

interface PropsI {
  status: BetStatusEnum;
}

const BetStatusIcon = ({ status }: PropsI) => {
  const {t} = useLingui();
  
  const statusObj: StatusObjI = {
    [BetStatusEnum.LIVE]: {
      statusText: t`Live`,
      icon: <ECGIcon className="h-7 w-7" fill={coolBlue} />,
    },
    [BetStatusEnum.CHALLENGE_PERIOD]: {
      statusText: t`Challenge Period`,
      icon: <ImHammer2 color={coolBlue} size={28} />,
    },
    [BetStatusEnum.CANCELLED]: {
      statusText: t`Cancelled`,
      icon: <AiOutlineCheckCircle color={coolBlue} size={28} />,
    },
    [BetStatusEnum.RESOLVED]: {
      statusText: t`Resolved`,
      icon: <AiOutlineCheckCircle color={coolBlue} size={28} />,
    },
    [BetStatusEnum.UNRESOLVED]: {
      statusText: t`Unresolved`,
      icon: <ImHammer2 color={coolBlue} size={28} />,
    },
    [BetStatusEnum.AWAITING_RESULT]: {
      statusText: t`Awaiting Result`,
      icon: <IoMdHourglass color={coolBlue} size={28} />,
    },
  };
  const { statusText, icon } = (statusObj as IndexableI)[status];


  return (
    <InfoModal
      text={statusText}
      placement="left"
      textClassName="whitespace-nowrap capitalize"
      toolTipClassName="mx-auto w-fit"
      modalClassName="!w-fit"
    >
      {icon}
    </InfoModal>
  );
};

export default BetStatusIcon;
