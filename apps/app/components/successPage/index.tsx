import { useEffect, useState } from "react";
import { Trans } from "@lingui/react/macro";
import Link from "next/link";
import styled from "styled-components";
import { coolBlue } from "styles/colors";
import { BET_PAGE_QUERY_STRING, isProduction } from "utils/helpers";

import CongratulationsEffect from "components/shared/CongratulationsEffect";
import YellowLink from "components/shared/Links/YellowLink";
import { yellowButtonCss } from "components/shared/StyledComponents";

import ShareButtons from "./ShareButtons";
import URLReadOnlyInput from "./URLReadOnlyInput";

const SCBetListText = styled.p`
  ${ yellowButtonCss }
  background-color: transparent;
  border: 1px solid ${ coolBlue };
  color: ${ coolBlue };
  margin: 0;

  &:hover {
    background-color: transparent;
    color: ${ coolBlue };
  }
`;

interface PropsI {
  id: string;
}

const Success = ({ id }: PropsI) => {
  const [url, setUrl] = useState<string>("");

  useEffect(() => {
    if (isProduction && id) setUrl(`${ process.env.NEXT_PUBLIC_SHARE_URL }/m/${ id }`);
    else setUrl(window.location.href);
  }, []);

  return (
    <div className="flex items-center justify-center md:h-[calc(100vh_-_6rem)]">
      <div className="my-12 space-y-4 px-4 text-center text-deepGray md:my-0 md:w-[25rem]">
        <h1 className="text-5xl">🎉</h1>
        <h1 className="mb-3 text-2xl font-bold uppercase">
          <Trans>The room has been created</Trans>
        </h1>
        <h6 className="mb-10 text-sm">
          <Trans>Share the link to the room with your friends</Trans>
        </h6>
        <div className="relative space-y-6">
          <URLReadOnlyInput id={id} url={url} setUrl={setUrl} />
          <ShareButtons url={url} />
          <YellowLink
            href={`/m/${ id }${ BET_PAGE_QUERY_STRING }`}
            className="!mb-4 !mt-12 h-12"
          >
            <Trans>Into the room</Trans>
          </YellowLink>
          <Link href="/">
            <SCBetListText className="h-12">
              <Trans>Bet List</Trans>
            </SCBetListText>
          </Link>
        </div>
      </div>
      <CongratulationsEffect />
    </div>
  );
};

export default Success;
