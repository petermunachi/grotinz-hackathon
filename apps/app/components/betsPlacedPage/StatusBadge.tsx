import React from "react";
import { useLingui } from "@lingui/react/macro";
import { BetCommitmentInfo, BetStatusEnum } from "utils/types.type";

import BetPlacedStatus from "components/layouts/BetListLayout/betList/BetRow/BetPlacedStatus";

interface StatusBadgeProps {
  status: BetStatusEnum;
  commitment?: BetCommitmentInfo;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, commitment }) => {
  const {t} = useLingui();

  const statusStyles: Record<BetStatusEnum, string> = {
    [BetStatusEnum.LIVE]: "bg-[#E0FFD9]/50 text-[#469A31]",
    [BetStatusEnum.AWAITING_RESULT]: "bg-[#D2D2D2] text-[#626262]",
    [BetStatusEnum.RESOLVED]: "bg-coolBlue text-white",
    [BetStatusEnum.CANCELLED]: "bg-[#D2D2D2] text-[#626262]",
    [BetStatusEnum.CHALLENGE_PERIOD]: "bg-[#D2D2D2] text-[#626262]",
    [BetStatusEnum.UNRESOLVED]: "bg-[#D2D2D2] text-[#626262]",
  };

  // Function to format status for display
  const getDisplayText = (status: BetStatusEnum): string => {
    switch (status) {
      case BetStatusEnum.AWAITING_RESULT:
        return t`awaiting result`;
      case BetStatusEnum.CHALLENGE_PERIOD:
        return t`challenge period`;
      case BetStatusEnum.CANCELLED:
        return t`cancelled`;
      case BetStatusEnum.UNRESOLVED:
        return t`unresolved`;
      case BetStatusEnum.RESOLVED:
        return t`resolved`;
      case BetStatusEnum.LIVE:
        return t`live`;
      default:
        return status;
    }
  };

  return (
    <span
      className={`flex py-1 px-2 w-32 text-xs justify-center capitalize font-semibold rounded-full ${
        statusStyles[status] || "bg-transparent"
      }`}
    >
      {getDisplayText(status)}
      {commitment && <BetPlacedStatus commitment={commitment} />}
    </span>
  );
};

export default StatusBadge;
