import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Trans } from "@lingui/react/macro";
import type { NextPage } from "next";
import Head from "next/head";

import { removeStepsData } from "components/createBetPage/ducks";
import MakePrediction from "components/createBetPage/MakePrediction";
import CreateBetPageLayout from "components/layouts/CreateBetPageLayout";

const CreateBetPage: NextPage = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    return () => {
      dispatch(removeStepsData(null));
    };
  }, []);

  return (
    <div className="text-textDefault">
      <Head>
        <title><Trans>
          Grotinz - Make Prediction
        </Trans></title>
      </Head>
      <CreateBetPageLayout>
        <MakePrediction />
      </CreateBetPageLayout>
    </div>
  );
};

export default CreateBetPage;
