import { Trans } from "@lingui/react/macro";
import type { NextPage } from "next";
import Head from "next/head";

import SettingsPageComponent from "components/SettingsPage";

const SettingsPage: NextPage = () => {
  return (
    <>
      <Head>
        <title>
          <Trans>Settings</Trans>
        </title>
      </Head>
      <SettingsPageComponent />
    </>
  );
};

export default SettingsPage;
