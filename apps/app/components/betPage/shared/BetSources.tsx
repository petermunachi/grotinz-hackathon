import { shallowEqual } from "react-redux";
import assert from "assert";
import Image from "next/legacy/image";
import { useAppSelector } from "redux/store";
import getImageUrl from "utils/getImageUrl";
import { formatUrl } from "utils/helpers";

const BetSources = () => {
  const sources = useAppSelector((state) => state.betPageReducer?.virtualMarket?.resultSources, shallowEqual);

  assert(sources, "sources === null");

  return (
    <ul className="space-y-5">
      {sources?.map((source) => {
        const url = source?.url.replace(/\/$/, "").replace(/^https?:\/\//, "");
        const sourceUrl = formatUrl(String(source?.url));

        return (
          <li key={source.title}>
            <a
              target="_blank"
              rel="noreferrer"
              href={sourceUrl}
              title={source?.url}
              className="flex w-full items-center gap-5 rounded-md border transition-all
                         border-solid border-darkGray shadow-around-sm shadow-transparent
                        hover:shadow-darkGray/50 bg-quaternary
                         p-5 text-deepGray [overflow-wrap:anywhere]"
            >
              <div className="relative h-12 max-h-12 w-12 min-w-[3rem] max-w-[3rem] overflow-hidden rounded-full">
                <Image
                  layout="fill"
                  objectFit="contain"
                  loading="lazy"
                  src={getImageUrl(`https://logo.clearbit.com/${url.split("/")[0]}`)}
                  alt={source.title}
                  width={122}
                  height={122}
                />
              </div>
              <div>
                <p className="mb-2 text-sm text-deepGray">{source?.title}</p>
                <p className="text-xs opacity-70">{url}</p>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
};

export default BetSources;
