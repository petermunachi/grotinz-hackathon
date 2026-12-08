import { ReactElement } from "react";

import BetSummary from "../SPA/BetSummary";
import BettingInterface from "../SPA/BettingInterface";
import MobilePredictionHeader from "../SPA/Mobile/MobilePredictionHeader";
import SourcesSection from "../SPA/SourcesSection";


const MobileBetPage = (): ReactElement => {

  return (
    <section className="h-full w-full py-5" data-name="main-bet-page">
      <MobilePredictionHeader />
      {/* <section className="h-full w-full py-5">
        <SectionsHeaders setSelectedSection={setSelectedSection} selectedSection={selectedSection} />
        <Sections selectedSection={selectedSection} />
      </section> */}

      <div className="flex mt-2 gap-4">
          <div className="flex flex-col gap-2 w-full max-auto mt-5">
            <BettingInterface />
            <BetSummary />
            <SourcesSection />
          </div>
        </div>
    </section>
  );
};

export default MobileBetPage;
