import React from "react";
import { Trans } from "@lingui/react/macro";
import { NaviEmissionWeekRow } from "hooks/useNaviOpsDashboard";
import { formatNaviDecimalAmount } from "utils/naviFormat";

type Props = {
  weeks: NaviEmissionWeekRow[];
};

function parseAmount(value: string): number {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

const EmissionWeeksChart: React.FC<Props> = ({ weeks }) => {
  if (weeks.length === 0) {
    return null;
  }

  const sorted = [...weeks].sort((a, b) => Number(a.week) - Number(b.week));
  const maxConsolation = sorted.reduce((max, week) => {
    const amount = parseAmount(week.consolationAmount);
    return amount > max ? amount : max;
  }, 0);

  if (maxConsolation === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-gray-700">
        <Trans>Weekly consolation emissions</Trans>
      </h3>
      <div className="flex h-40 items-end gap-1 border-b border-gray-200 pb-1">
        {sorted.map((week) => {
          const consolation = parseAmount(week.consolationAmount);
          const heightPct = (consolation / maxConsolation) * 100;
          const navitLabel = formatNaviDecimalAmount(week.consolationAmount);
          return (
            <div
              key={week.week}
              className="group relative flex flex-1 flex-col items-center justify-end"
              title={`Week ${week.week}: ${navitLabel} NAVIT`}
            >
              <div
                className="w-full rounded-t bg-coolBlue/80 transition-colors group-hover:bg-coolBlue"
                style={{ height: `${Math.max(heightPct, 2)}%` }}
              />
              <span className="mt-1 text-[10px] text-gray-500">{week.week}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EmissionWeeksChart;
