import { useEffect } from "react";
import { useDispatch } from "react-redux";
import type { NextPage } from "next";
import Head from "next/head";
import { useRouter } from "next/router";

import { removeStepsData } from "components/createBetPage/ducks";
import ProfilePage from "components/profileUi/Profile/MarketsPage";

const ProfileAddressPage: NextPage = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { address } = router.query;

  useEffect(() => {
    return () => {
      dispatch(removeStepsData(null));
    };
  }, []);

  return (
    <div className="text-textDefault bg-white p-2 rounded-2xl">
      <Head>
        <title>Grotinz - Profile</title>
      </Head>
      <ProfilePage address={typeof address === 'string' ? address : undefined} />
    </div>
  );
};

export default ProfileAddressPage;

