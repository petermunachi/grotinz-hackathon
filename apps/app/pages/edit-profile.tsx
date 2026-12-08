import useResponsive from "hooks/useResponsive";
import type { NextPage } from "next";
import Head from "next/head";

import ProfileForm from "components/profileUi/Profile/createProfile";
import UserProfileSubmissionsAccordion from "components/profileUi/Profile/UserProfileSubmissionsAccordion";

const EditProfilePage: NextPage = () => {
  const { isMobile } = useResponsive();

  return (
    <div className="text-textDefault bg-white rounded-2xl">
      <Head>
        <title>Grotinz - Edit Profile</title>
      </Head>
      <div className="pt-8">
        <UserProfileSubmissionsAccordion isMobile={isMobile} />
        <ProfileForm isMobile={isMobile} />
      </div>
    </div>
  );
};

export default EditProfilePage;
