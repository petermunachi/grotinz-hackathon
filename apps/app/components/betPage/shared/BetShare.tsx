import { useEffect, useMemo, useState } from "react";
import { FaShareAltSquare } from "react-icons/fa";
import {
  FacebookIcon,
  FacebookShareButton,
  TelegramIcon,
  TelegramShareButton,
  TwitterIcon,
  TwitterShareButton,
} from "react-share";
import { Trans } from "@lingui/react/macro";
import styled from "styled-components";
import { useAccount } from "wagmi";

import CopyButton from "components/shared/CopyButton";

const SCList = styled.ul`
  & > li {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    overflow: hidden;
  }
`;

const BetShare = () => {
  const { address } = useAccount();
  const [url, setUrl] = useState<string>("");

  // Generate URL with only refer param, removing any existing query params
  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    
    // Get base URL without query params
    const baseUrl = window.location.origin + window.location.pathname;
    
    // Only add refer param if user has connected wallet
    if (address) {
      return `${baseUrl}?refer=${address}`;
    }
    
    return baseUrl;
  }, [address]);

  useEffect(() => {
    setUrl(shareUrl);
  }, [shareUrl]);

  return (
    <section className="flex flex-col items-center gap-2">
      <p className="flex items-center gap-1 text-sm text-deepGray">
        <FaShareAltSquare />
        <Trans>Share</Trans>
      </p>
      <SCList className="flex flex-row items-center gap-2">
        <li>
          <FacebookShareButton url={url} resetButtonStyle={false}>
            <FacebookIcon className="rounded-full" size={26} />
          </FacebookShareButton>
        </li>
        <li>
          <TwitterShareButton url={url} resetButtonStyle={false}>
            <TwitterIcon className="rounded-full" size={26} />
          </TwitterShareButton>
        </li>
        <li>
          <TelegramShareButton data-test-id="telegram" url={url}>
            <TelegramIcon className="rounded-full" size={26} />
          </TelegramShareButton>
        </li>
        <li className="cursor-pointer !overflow-visible !rounded-none">
          <CopyButton copyText={url} />
        </li>
      </SCList>
    </section>
  );
};

export default BetShare;
