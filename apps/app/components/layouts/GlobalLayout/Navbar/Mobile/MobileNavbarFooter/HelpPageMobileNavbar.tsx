import { BiHelpCircle } from "react-icons/bi";
import { Trans } from "@lingui/react/macro";
import Link from "next/link";
import { useRouter } from "next/router";

import HighlightedNavBox from "./HighlightedNavBox";
import FooterText from "./MobileNavItemText";

const HelpPageMobileNavbar = () => {
  const { pathname } = useRouter();

  return (
    <Link href="/help" className="h-full w-full ">
      <HighlightedNavBox isActive={pathname === "/help"}>
        <BiHelpCircle color="white" className="h-7 w-7" />
        <FooterText>
          <Trans>Help</Trans>
        </FooterText>
      </HighlightedNavBox>
    </Link>
  );
};

export default HelpPageMobileNavbar;
