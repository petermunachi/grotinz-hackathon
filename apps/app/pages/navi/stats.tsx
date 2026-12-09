import React from "react";
import { Trans } from "@lingui/react/macro";
import Head from "next/head";

import NaviGlobalStats from "components/navi/NaviGlobalStats";

const NaviStatsPage: React.FC = () => {
  return (
    <div className="rounded-2xl p-2 text-textDefault">
      <Head>
        <title>
          <Trans>Grotinz - NAVI Stats</Trans>
        </title>
        <meta name="description" content="Public NAVI protocol transparency dashboard" />
      </Head>

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <NaviGlobalStats />
        </div>
      </div>
    </div>
  );
};

export default NaviStatsPage;
