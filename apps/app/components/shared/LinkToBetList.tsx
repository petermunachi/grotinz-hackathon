import { Trans } from "@lingui/react/macro";
import Link from "next/link";

const LinkToBetList = () => {
  return (
    <Link
      href="/"
      className="mx-auto mt-8 block w-fit rounded-md bg-coolBlue px-16 py-4
                    font-semibold uppercase text-black transition-all hover:bg-coolBlue"
    >
      <Trans>
        Go back to Bet List
      </Trans>
    </Link>
  );
};

export default LinkToBetList;
