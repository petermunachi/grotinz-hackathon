import { useState } from "react";
import { Trans } from "@lingui/react/macro";

import { IndexableI } from "components/shared/Types.type";

// import Bridging from "./Bridging";
// import BuyMATICAndUSDT from "./BuyMATICAndUSDT";
import HelpPageConnectWallet from "./HelpPageConnectWallet";
// import PlayersTutorial from "./PlayersTutorial";
// import VFCreationTutorial from "./VFCreationTutorial";

export interface DropdownPropsI {
  isOpen: boolean;
  handleToggle: () => void;
}

interface isOpenI {
  connectWallet: boolean;
  buyUSDT: boolean;
  bridging: boolean;
  vfCreationTutorial: boolean;
  playersTutorial: boolean;
}

const initialState = {
  connectWallet: false,
  buyUSDT: false,
  bridging: false,
  vfCreationTutorial: false,
  playersTutorial: false,
};

const Help = () => {
  const [isOpen, setIsOpen] = useState<isOpenI>(initialState);

  const handleToggleDropdown = (type: keyof isOpenI) => {
    setIsOpen((prevState) => ({ ...initialState, [type]: !(prevState as IndexableI)[type] }));
  };

  return (
    <>
      <header className="mb-12 pt-6 text-center">
        <h1 className="text-3xl font-bold text-deepGray transition-all md:text-4xl">
          <Trans>
            Onboarding <span className="font-bold text-coolBlue">#theeasyway</span>
          </Trans>
        </h1>
        <div className="mt-16 text-lg text-deepGray md:text-xl">
          <p className="mb-4"><Trans>Join the decentralized betting paradigm the easy way.</Trans></p>
          <Trans>
            No caps on winnings. No house. Just players in a pooled setup.
            <br />
            Variety of topics including crypto, sports, politics and more.
          </Trans>
        </div>
      </header>
      <hr className="mx-auto mb-12 w-72 border-2 border-coolBlue" />
      <section className="mx-auto mt-12 max-w-[700px] space-y-6 pb-12">
        <HelpPageConnectWallet
          isOpen={isOpen.connectWallet}
          handleToggle={() => handleToggleDropdown("connectWallet")}
        />
        {/* <BuyMATICAndUSDT isOpen={isOpen.buyUSDT} handleToggle={() => handleToggleDropdown("buyUSDT")} /> */}
        {/* <Bridging isOpen={isOpen.bridging} handleToggle={() => handleToggleDropdown("bridging")} /> */}
        {/* <PlayersTutorial isOpen={isOpen.playersTutorial} handleToggle={() => handleToggleDropdown("playersTutorial")} /> */}
        {/* <VFCreationTutorial
          isOpen={isOpen.vfCreationTutorial}
          handleToggle={() => handleToggleDropdown("vfCreationTutorial")}
        /> */}
      </section>
    </>
  );
};

export default Help;
