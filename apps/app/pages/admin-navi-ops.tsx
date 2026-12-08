import React from "react";
import { Trans } from "@lingui/react/macro";
import Head from "next/head";

import AdminActionsNaviOps from "components/profileUi/admin-actions/AdminActionsNaviOps";

const AdminNaviOpsPage: React.FC = () => {
  return (
    <div className="rounded-2xl p-2 text-textDefault">
      <Head>
        <title>
          <Trans>Grotinz - NAVI Ops</Trans>
        </title>
        <meta name="description" content="Operator dashboard for NAVI emission and buyback operations" />
      </Head>

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AdminActionsNaviOps />
        </div>
      </div>
    </div>
  );
};

export default AdminNaviOpsPage;
