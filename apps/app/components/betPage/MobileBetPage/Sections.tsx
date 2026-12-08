import { ReactElement } from "react";
import { useLingui } from "@lingui/react/macro";
import { BetSectionsEnum } from "utils/types.type";
import { useAccount } from "wagmi";

import * as SC from "components/betPage/shared/StyledComponents";
import { IndexableI } from "components/shared/Types.type";

import BetShare from "../shared/BetShare";
import BetSources from "../shared/BetSources";
import BetSummary from "../shared/BetSummary";
import BettingBox from "../shared/BettingBox";

interface PropsI {
  selectedSection: BetSectionsEnum;
}

interface sectionsArrI {
  [ket: string]: React.ReactNode;
}
const Sections = ({ selectedSection }: PropsI): ReactElement => {
  const {t} = useLingui();

  const Summary = () => {
    const { address } = useAccount();

    return (
      <>
        {address && <BetSummary title="Bets Placed" account={address} />}
        <BetSummary title={t`Overall Summary`} />
      </>
    );
  };

  const sectionsArr: sectionsArrI = {
    [BetSectionsEnum.BET]: <BettingBox />,
    [BetSectionsEnum.SUMMARY]: <Summary />,
    [BetSectionsEnum.SOURCES]: <BetSources />,
  };

  return (
    <SC.BoxWrapper>
      {(sectionsArr as IndexableI)[selectedSection]}
      <div className={selectedSection === BetSectionsEnum.SOCIAL ? "" : "!hidden"}>
        <BetShare />
      </div>
    </SC.BoxWrapper>
  );
};

export default Sections;
