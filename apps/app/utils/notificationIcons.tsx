import { AiOutlineExclamationCircle } from "react-icons/ai";
import { BiAlarmExclamation } from "react-icons/bi";
import { FaBalanceScale } from "react-icons/fa";
import { GrMoney } from "react-icons/gr";
import { HiOutlineFire } from "react-icons/hi";
import { TbGavel } from "react-icons/tb";
import { TiCancelOutline } from "react-icons/ti";

import DoubleChipIcon from "components/icons/DoubleChipIcon";

import { ActivityType } from "./types.type";

const iconClassNames = "mx-auto opacity-70";

const notificationIcons = {
  [ActivityType.IS_WON]: <GrMoney size={20} className="mx-auto opacity-70 invert" />,
  [ActivityType.IS_CHALLENGED]: <FaBalanceScale size={24} className={iconClassNames} />,
  [ActivityType.IS_CHALLENGEABLE]: <TbGavel size={24} className={iconClassNames} />,
  [ActivityType.IS_NEW_VIRTUALFLOOR]: <DoubleChipIcon className="h-6 w-6 opacity-70" />,
  [ActivityType.IS_CANCELLED]: <TiCancelOutline size={24} className={iconClassNames} />,
  [ActivityType.IS_POOL_SIZE]: <HiOutlineFire size={24} className={iconClassNames} />,
  [ActivityType.IS_RESOLVABLE]: <BiAlarmExclamation size={24} className={iconClassNames} />,
  [ActivityType.IS_LOST]: <AiOutlineExclamationCircle size={20} className={iconClassNames} />,
};

export default notificationIcons;
