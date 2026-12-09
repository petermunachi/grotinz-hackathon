import { Trans } from "@lingui/react/macro";

import LinkToBetList from "components/shared/LinkToBetList";

interface PropsI {
  text?: string;
}

const Error404 = ({ text }: PropsI) => {
  return (
    <section className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
      <h1 className="text-[10rem] font-bold text-deepGray">404</h1>
      <h6 className="text-deepGray">
        <Trans>{text || "Ooops! It seems the page you are looking for does not exist!"}</Trans>
      </h6>
      <LinkToBetList />
    </section>
  );
};

export default Error404;
