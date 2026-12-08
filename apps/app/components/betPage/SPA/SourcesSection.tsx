// components/SourcesSection.tsx
import React from 'react';
import { IoChevronForward } from 'react-icons/io5';
import { shallowEqual } from 'react-redux';
import { Trans } from '@lingui/react/macro';
import assert from 'assert';
import { useAppSelector } from 'redux/store';

const SourcesSection: React.FC = () => {
  const sources = useAppSelector((state) => state.betPageReducer?.virtualMarket?.resultSources, shallowEqual);
  assert(sources, "sources === null");

  const formatUrl = (url: string) => {
    return url.replace(/\/$/, "").replace(/^https?:\/\//, "");
  };

  const getSourceUrl = (url: string) => {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return `https://${url}`;
    }
    return url;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">
        <Trans>Sources</Trans>
      </h3>

      <div className="space-y-4 overflow-x-auto max-h-72">
        {sources?.map((source) => {
          const formattedUrl = formatUrl(source.url);
          const sourceUrl = getSourceUrl(source.url);

          return (
            <a
              key={source.title}
              href={sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="flex flex-row justify-between items-center rounded-2xl p-4 bg-[#F4F4F480] hover:bg-gray-200 transition-colors duration-200"
            >
              <div className="flex-1">
                <p className="font-medium text-gray-900">{source.title}</p>
                <p className="text-[#929292] text-sm">{formattedUrl}</p>
              </div>

              <div
                className={`
                  flex items-center justify-center
                  w-9 h-9 rounded-full
                  transition-all duration-200 bg-transparent text-[#1E1E1E] border border-black
                `}
              >
                <IoChevronForward size={20} className="mx-auto" />
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
};

export default SourcesSection;
