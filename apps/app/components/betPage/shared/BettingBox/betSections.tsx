import { BetStateEnum } from "utils/betState";

import ActiveBet from "components/betPage/SPA/ActiveBet";

import AdminMayFinalizeUnsetResultBody from "./AdminMayFinalizeUnsetResult/Body";
import AdminMayFinalizeUnsetResultHeader from "./AdminMayFinalizeUnsetResult/Header";
import BetCreatorSetResultBody from "./BetCreatorSetResult/Body";
import BetCreatorSetResultHeader from "./BetCreatorSetResult/Header";
import ChallengeResultBody from "./ChallengeResult/Body";
import ChallengeResultHeader from "./ChallengeResult/Header";
import ClaimableBetBody from "./ClaimableBet/Body";
import ClaimableBetHeader from "./ClaimableBet/Header";
import ConfirmUnchallengedResultBody from "./ConfirmUnchallengedResult/Body";
import ConfirmUnchallengedResultHeader from "./ConfirmUnchallengedResult/Header";
import NeverResolvableBetBody from "./NeverResolvableBet/Body";
import NeverResolvableBetHeader from "./NeverResolvableBet/Header";
import ResultChallengedBetBody from "./ResultChallengedBet/Body";
import ConsolationClaim from "./ConsolationClaim";
import LaterResolvableBet from "./LaterResolvableBet";
import ResultChallengedBet from "./ResultChallengedBet";

interface BetSectionI {
  [key: string]: {
    header?: React.ReactNode;
    body?: React.ReactNode;
  };
}

const betSection: BetSectionI = {
  [BetStateEnum.Active_Open]: {
    body: <ActiveBet />,
  },
  [BetStateEnum.Active_Closed_ResolvableNever]: {
    header: <NeverResolvableBetHeader />,
    body: <NeverResolvableBetBody />,
  },
  [BetStateEnum.Active_Closed_ResolvableLater]: {
    header: <LaterResolvableBet />,
  },
  [BetStateEnum.Active_Closed_ResolvableNow_ResultNone_CreatorMaySetResult]: {
    header: <BetCreatorSetResultHeader />,
    body: <BetCreatorSetResultBody />,
  },
  [BetStateEnum.Active_Closed_ResolvableNow_ResultNone_AdminMayFinalizeUnsetResult]: {
    header: <AdminMayFinalizeUnsetResultHeader />,
    body: <AdminMayFinalizeUnsetResultBody />,
  },
  [BetStateEnum.Active_Closed_ResolvableNow_ResultSet_SomeoneMayChallengeSetResult]: {
    header: <ChallengeResultHeader />,
    body: <ChallengeResultBody />,
  },
  [BetStateEnum.Active_Closed_ResolvableNow_ResultChallenged]: {
    header: <ResultChallengedBet />,
    body: <ResultChallengedBetBody />,
  },
  [BetStateEnum.Active_Closed_ResolvableNow_ResultSet_SomeoneMayConfirmUnchallengedResult]: {
    header: <ConfirmUnchallengedResultHeader />,
    body: <ConfirmUnchallengedResultBody />,
  },
  [BetStateEnum.Claimable]: {
    header: <ClaimableBetHeader />,
    body: (
      <>
        <ClaimableBetBody />
        <ConsolationClaim />
      </>
    ),
  },
};

export default betSection;
