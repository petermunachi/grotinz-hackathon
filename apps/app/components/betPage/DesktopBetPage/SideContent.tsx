import React from "react";

import Pool from "../shared/Pool";
import ResultsDate from "../shared/ResultsDate";
import StartingPot from "../shared/StartingPot";

const SideBar = () => {

  return (
    <aside className="sticky right-0 top-[8.5rem]">
      <div className="relative h-full w-full">
        <section className="absolute right-0 top-0 space-y-6 text-right">
          <Pool />
          <StartingPot />
          <ResultsDate />
        </section>
      </div>
    </aside>
  );
};

export default SideBar;
