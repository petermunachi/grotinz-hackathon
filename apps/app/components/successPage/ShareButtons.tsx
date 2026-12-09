import {
  FacebookIcon,
  FacebookShareButton,
  TelegramIcon,
  TelegramShareButton,
  TwitterIcon,
  TwitterShareButton,
} from "react-share";

interface PropsI {
  url: string;
}

const ShareButtons = ({ url }: PropsI) => {
  return (
    <section>
      <h6 className="mb-3 mt-8 text-sm">Share with your friends</h6>
      <ul className="my-3 flex items-center justify-center gap-3">
        <li>
          <FacebookShareButton
            data-test-id="facebook"
            url={url}
            className="overflow-hidden rounded-full"
            resetButtonStyle={false}
          >
            <FacebookIcon size={30} />
          </FacebookShareButton>
        </li>
        <li>
          <TwitterShareButton
            data-test-id="twitter"
            className="overflow-hidden rounded-full"
            url={url}
            resetButtonStyle={false}
          >
            <TwitterIcon size={30} />
          </TwitterShareButton>
        </li>
        <li>
          <TelegramShareButton data-test-id="telegram" url={url} className="overflow-hidden rounded-full">
            <TelegramIcon size={30} />
          </TelegramShareButton>
        </li>
      </ul>
    </section>
  );
};

export default ShareButtons;
