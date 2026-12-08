import { ReactElement } from "react";
import React from 'react';

import Header from "components/betPage/shared/Header";

import BetSummary from '../SPA/BetSummary';
import BettingInterface from "../SPA/BettingInterface";
// import PredictionChart from '../SPA/PredictionChart';
import PredictionHeader from '../SPA/PredictionHeader';
import SourcesSection from '../SPA/SourcesSection';

import BettingBox from "./BettingBox";
import SideContent from "./SideContent";
import Sources from "./Sources";
import Summary from "./Summary";

const DesktopBetPage = (): ReactElement => {
  return (
    <>
   <section className="relative pb-5">
      <div>
        <PredictionHeader />

        <div className="flex mt-2 gap-2">
          <div className="w-4/12 mb-5">
            <BettingInterface />
          </div>

          <div className="flex flex-col gap-2 w-8/12">
            {/* <PredictionChart data={predictionData.chartData} /> */}
            <BetSummary />
            <SourcesSection />
          </div>
        </div>
      </div>
    </section>
    </>
  );
};

DesktopBetPage.SideContent = SideContent;
DesktopBetPage.Header = Header;
DesktopBetPage.BettingBox = BettingBox;
DesktopBetPage.Summary = Summary;
DesktopBetPage.Sources = Sources;

export default DesktopBetPage;
