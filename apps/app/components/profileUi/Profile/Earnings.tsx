import React, { useMemo, useState } from 'react';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { useAppSelector } from 'redux/store';

import DropdownBox from 'components/shared/DropdownBox';
import type { VoidFunctionT } from 'components/shared/Modals/PopperModal';

type RangeKey = '30' | '90' | 'all';

// Helper function to format currency
const formatCurrency = (value: string | number): string => {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '$0.00';
  const formatted = Math.abs(num).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return num < 0 ? `-$${formatted}` : `$${formatted}`;
};

// Helper function to format short date
const formatShortDate = (timestamp: string | number): string => {
  const date = new Date(typeof timestamp === 'string' ? parseInt(timestamp) * 1000 : timestamp * 1000);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

interface LineChartProps {
  totalBetVolume: number[];
  totalGrossEarnings: number[];
  totalNetEarnings: number[];
  isMobile?: boolean;
}

const LineChart = ({ totalBetVolume, totalGrossEarnings, totalNetEarnings, isMobile }: LineChartProps) => {
  const width = isMobile ? (typeof window !== 'undefined' ? Math.min(window.innerWidth - 32, 980) : 980) : 980;
  const height = isMobile ? 180 : 220;
  const paddingTopBottom = 12;
  const dataLength = Math.max(totalBetVolume.length, totalGrossEarnings.length, totalNetEarnings.length);
  const step = dataLength > 1 ? width / (dataLength - 1) : width;

  // Calculate min and max across all three series
  // Always use 0 as the minimum (baseline) so lines stay flat at 0
  const allValues = [...totalBetVolume, ...totalGrossEarnings, ...totalNetEarnings].filter(v => !isNaN(v) && isFinite(v) && v > 0);
  const maxValue = allValues.length > 0 ? Math.max(...allValues) : 0;
  // Add some padding at the top (10% or minimum 100 units if no values)
  const max = maxValue > 0 ? maxValue * 1.1 : 100;
  
  const scaleY = (v: number) => {
    // Clamp value to be at least 0
    const clampedValue = Math.max(0, v);
    if (maxValue === 0) return height - paddingTopBottom; // All at baseline if no values
    // Scale: 0 maps to bottom (height - paddingTopBottom), max maps to top (paddingTopBottom)
    return height - paddingTopBottom - (clampedValue / max) * (height - paddingTopBottom * 2);
  };

  const xPositions = Array.from({ length: dataLength }, (_, i) => i * step);
  
  // Calculate y positions for each series
  const getYPositions = (values: number[]) => values.map((v) => scaleY(v));
  const totalBetVolumeY = getYPositions(totalBetVolume);
  const totalGrossEarningsY = getYPositions(totalGrossEarnings);
  const totalNetEarningsY = getYPositions(totalNetEarnings);

  // Create points for each polyline
  const getPoints = (yPositions: number[]) => xPositions.map((x, i) => `${x},${yPositions[i] || yPositions[0] || height / 2}`).join(' ');
  const totalBetVolumePoints = getPoints(totalBetVolumeY);
  const totalGrossEarningsPoints = getPoints(totalGrossEarningsY);
  const totalNetEarningsPoints = getPoints(totalNetEarningsY);

  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const handleMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const i = Math.max(0, Math.min(dataLength - 1, Math.round(x / step)));
    setHoverIndex(i);
  };

  const handleLeave = () => setHoverIndex(null);

  const formatCurrency = (n: number) => {
    const formatted = Math.abs(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return n < 0 ? `-$${formatted}` : `$${formatted}`;
  };

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[220px]"
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
      >
        {/* vertical grid lines aligned with points */}
        {xPositions.map((x, idx) => (
          <line key={idx} x1={x} y1={paddingTopBottom} x2={x} y2={height - paddingTopBottom} stroke="#E9E9EC" strokeWidth={1} />
        ))}
        
        {/* Three lines */}
        {/* Line 1: Total Bet Volume - Blue */}
        <polyline fill="none" stroke="#3B82F6" strokeWidth={2} points={totalBetVolumePoints} />
        {/* Line 2: Total Gross Earnings - Green */}
        <polyline fill="none" stroke="#10B981" strokeWidth={2} points={totalGrossEarningsPoints} />
        {/* Line 3: Total Net Earnings - Teal */}
        <polyline fill="none" stroke="#2C6F6A" strokeWidth={2} points={totalNetEarningsPoints} />

        {/* hover artifacts */}
        {hoverIndex !== null && (
          <>
            <line
              x1={xPositions[hoverIndex]}
              y1={paddingTopBottom}
              x2={xPositions[hoverIndex]}
              y2={height - paddingTopBottom}
              stroke="#BDBDBD"
              strokeDasharray="4 4"
              strokeWidth={2}
            />
            {/* Circles for each line at hover point */}
            {totalBetVolumeY[hoverIndex] !== undefined && (
              <circle cx={xPositions[hoverIndex]} cy={totalBetVolumeY[hoverIndex]} r={4} fill="#3B82F6" stroke="#FFFFFF" strokeWidth={2} />
            )}
            {totalGrossEarningsY[hoverIndex] !== undefined && (
              <circle cx={xPositions[hoverIndex]} cy={totalGrossEarningsY[hoverIndex]} r={4} fill="#10B981" stroke="#FFFFFF" strokeWidth={2} />
            )}
            {totalNetEarningsY[hoverIndex] !== undefined && (
              <circle cx={xPositions[hoverIndex]} cy={totalNetEarningsY[hoverIndex]} r={4} fill="#2C6F6A" stroke="#FFFFFF" strokeWidth={2} />
            )}
          </>
        )}
      </svg>

      {/* Legend */}
      <div className={`flex items-center justify-center ${isMobile ? 'flex-wrap gap-3' : 'gap-6'} mt-4 ${isMobile ? 'text-[10px]' : 'text-xs'}`}>
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-[#3B82F6]"></div>
          <span className="text-textMuted">{isMobile ? 'Bet Volume' : 'Total Bet Volume'}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-[#10B981]"></div>
          <span className="text-textMuted">{isMobile ? 'Gross Earnings' : 'Total Gross Earnings'}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-[#2C6F6A]"></div>
          <span className="text-textMuted">{isMobile ? 'Net Earnings' : 'Total Net Earnings'}</span>
        </div>
      </div>

      {/* tooltip */}
      {hoverIndex !== null && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 rounded-lg bg-black px-3 py-2 text-sm font-semibold text-white shadow-md"
          style={{ left: `${(xPositions[hoverIndex] / width) * 100}%`, top: (totalNetEarningsY[hoverIndex] || height / 2) - 60 }}
        >
          <div className="space-y-1">
            {totalBetVolume[hoverIndex] !== undefined && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#3B82F6]"></div>
                <span>Total Bet Volume: {formatCurrency(totalBetVolume[hoverIndex])}</span>
              </div>
            )}
            {totalGrossEarnings[hoverIndex] !== undefined && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#10B981]"></div>
                <span>Total Gross Earnings: {formatCurrency(totalGrossEarnings[hoverIndex])}</span>
              </div>
            )}
            {totalNetEarnings[hoverIndex] !== undefined && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#2C6F6A]"></div>
                <span>Total Net Earnings: {formatCurrency(totalNetEarnings[hoverIndex])}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

import { EarningsTable } from './EarningsTable';
import StatsDisplay from './StatsDisplay';

interface EarningsProps {
  address?: string;
  isMobile?: boolean;
}

const Earnings: React.FC<EarningsProps> = ({ address, isMobile = false }) => {
  const [range, setRange] = useState<RangeKey>('30');
  const rangeLabel = useMemo(() => ({ '30': 'Last 30 days', '90': 'Last 90 days', 'all': 'All' }[range]), [range]);

  // Get earnings data from Redux (fetched by parent component)
  const normalizedAddress = address?.toLowerCase();
  const allEarnings = useAppSelector((state: any) => state.profileManagement.userEarnings);
  const isLoading = useAppSelector((state: any) => state.profileManagement.loading.userEarnings);
  const earnings = normalizedAddress ? allEarnings[normalizedAddress] : null;

  // Get net profit from netEarningsCumulative
  const netProfit = earnings ? parseFloat(earnings.netEarningsCumulative) : 0;
  
  // Get chart data from profit snapshots - three lines
  const getChartData = () => {
    const now = Date.now() / 1000;
    const oneDay = 24 * 60 * 60;
    
    // Helper to get start of day timestamp (using UTC to avoid timezone issues)
    const getDayStart = (timestamp: number) => {
      const date = new Date(timestamp * 1000);
      // Use UTC methods to ensure consistent day boundaries
      const year = date.getUTCFullYear();
      const month = date.getUTCMonth();
      const day = date.getUTCDate();
      const utcDate = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
      return Math.floor(utcDate.getTime() / 1000);
    };

    // Helper to clamp negative values to 0
    const clampToZero = (value: number) => Math.max(0, value);

    if (!earnings?.profitSnapshots || earnings.profitSnapshots.length === 0) {
      // Return 30 days of zeros
      const days = Array.from({ length: 30 }, (_, i) => {
        const dayStart = getDayStart(now - (29 - i) * oneDay);
        return dayStart;
      });
      return {
        totalBetVolume: days.map(() => 0),
        totalGrossEarnings: days.map(() => 0),
        totalNetEarnings: days.map(() => 0),
      };
    }

    const snapshots = earnings.profitSnapshots;
    const thirtyDaysAgo = getDayStart(now - 29 * oneDay);
    const ninetyDaysAgo = getDayStart(now - 89 * oneDay);

    // Create a map of dayStart -> snapshot for quick lookup
    // Normalize snapshot dayStart timestamps to ensure proper matching
    const snapshotMap = new Map<number, any>();
    let filteredSnapshots = snapshots;
    
    if (range === '30') {
      filteredSnapshots = snapshots.filter((s: any) => {
        const snapshotDayStart = getDayStart(parseInt(s.dayStart));
        return snapshotDayStart >= thirtyDaysAgo;
      });
    } else if (range === '90') {
      filteredSnapshots = snapshots.filter((s: any) => {
        const snapshotDayStart = getDayStart(parseInt(s.dayStart));
        return snapshotDayStart >= ninetyDaysAgo;
      });
    }
    
    // Normalize dayStart when storing in map to ensure exact matches
    filteredSnapshots.forEach((s: any) => {
      const dayStart = getDayStart(parseInt(s.dayStart));
      snapshotMap.set(dayStart, s);
    });

    // Generate data points
    const totalBetVolume: number[] = [];
    const totalGrossEarnings: number[] = [];
    const totalNetEarnings: number[] = [];

    if (range === 'all') {
      // For "all" range, use snapshots as-is without filling gaps
      filteredSnapshots.forEach((snapshot: any) => {
        totalBetVolume.push(clampToZero(parseFloat(snapshot.totalBetsVolume || '0')));
        totalGrossEarnings.push(clampToZero(parseFloat(snapshot.totalGrossEarnings || '0')));
        totalNetEarnings.push(clampToZero(parseFloat(snapshot.totalNetEarnings || '0')));
      });
    } else {
      // For 30 or 90 day ranges, generate exactly that many days
      const daysCount = range === '30' ? 30 : 90;
      const startDay = range === '30' ? thirtyDaysAgo : ninetyDaysAgo;

      for (let i = 0; i < daysCount; i++) {
        // Calculate the day start for this iteration
        // startDay is already normalized, so we just add days and normalize again to be safe
        const dayTimestamp = startDay + i * oneDay;
        const currentDayStart = getDayStart(dayTimestamp);
        const snapshot = snapshotMap.get(currentDayStart);
        
        if (snapshot) {
          totalBetVolume.push(clampToZero(parseFloat(snapshot.totalBetsVolume || '0')));
          totalGrossEarnings.push(clampToZero(parseFloat(snapshot.totalGrossEarnings || '0')));
          totalNetEarnings.push(clampToZero(parseFloat(snapshot.totalNetEarnings || '0')));
        } else {
          // No data for this day, use 0
          totalBetVolume.push(0);
          totalGrossEarnings.push(0);
          totalNetEarnings.push(0);
        }
      }
    }

    return {
      totalBetVolume,
      totalGrossEarnings,
      totalNetEarnings,
    };
  };

  const chartData = getChartData();
  const hasChartData = chartData.totalBetVolume.length > 0 || chartData.totalGrossEarnings.length > 0 || chartData.totalNetEarnings.length > 0;

  // Get date range for chart
  const getDateRange = () => {
    const now = Date.now() / 1000;
    const oneDay = 24 * 60 * 60;
    
    // Helper to get start of day timestamp (using UTC to avoid timezone issues)
    const getDayStart = (timestamp: number) => {
      const date = new Date(timestamp * 1000);
      // Use UTC methods to ensure consistent day boundaries
      const year = date.getUTCFullYear();
      const month = date.getUTCMonth();
      const day = date.getUTCDate();
      const utcDate = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
      return Math.floor(utcDate.getTime() / 1000);
    };

    if (range === '30') {
      const thirtyDaysAgo = getDayStart(now - 29 * oneDay);
      const today = getDayStart(now);
      return {
        start: formatShortDate(thirtyDaysAgo.toString()),
        end: formatShortDate(today.toString()),
      };
    } else if (range === '90') {
      const ninetyDaysAgo = getDayStart(now - 89 * oneDay);
      const today = getDayStart(now);
      return {
        start: formatShortDate(ninetyDaysAgo.toString()),
        end: formatShortDate(today.toString()),
      };
    } else {
      // 'all' range - use actual snapshot dates
      if (!earnings?.profitSnapshots || earnings.profitSnapshots.length === 0) {
        return { start: '', end: '' };
      }
      const snapshots = earnings.profitSnapshots;
      return {
        start: formatShortDate(snapshots[0].dayStart),
        end: formatShortDate(snapshots[snapshots.length - 1].dayStart),
      };
    }
  };

  const dateRange = getDateRange();

  // Get stats
  const stats = useMemo(() => {
    if (!earnings) {
      return [
        { title: 'Net Earnings', value: '$0.00' },
        { title: 'Total bets placed', value: '$0.00' },
        { title: 'Biggest Win', value: '$0.00' },
      ];
    }

    return [
      { title: 'Net Earnings', value: formatCurrency(netProfit) },
      { title: 'Total bets placed', value: formatCurrency(earnings.totalBetsVolume) },
      { title: 'Biggest Win', value: formatCurrency(earnings.biggestWin) },
    ];
  }, [earnings, netProfit]);

  // Get earning events for table
  const earningEvents = earnings?.earningEvents || [];

  // Button component that supports PopperModal's injected `isShown` prop
  const RangeButton = ({ label, isShown }: { label: string; isShown?: boolean }) => (
    <button className="rounded-full border border-stateSoft/15 bg-white px-3 py-1.5 text-sm text-textDefault flex items-center gap-2">
      {label}
      <span className="text-textMuted">{isShown ? <FiChevronUp /> : <FiChevronDown />}</span>
    </button>
  );

  // const SortButton = ({ label, isShown }: { label: string; isShown?: boolean }) => (
  //   <button className="flex items-center gap-2 rounded-md border border-stateSoft/10 bg-white px-3 py-1.5 text-sm text-textDefault">
  //     <FiClock className="text-textMuted" />
  //     <span>{label}</span>
  //     <span className="mx-2 h-4 w-px bg-stateSoft/20" />
  //     <span className="text-textMuted">{isShown ? <FiChevronUp /> : <FiChevronDown />}</span>
  //   </button>
  // );

  return (
    <div className="space-y-6">
      {/* Top header */}
      <div className={`flex ${isMobile ? 'flex-col' : 'items-start justify-between'} ${isMobile ? 'gap-4' : ''}`}>
        <div className="space-y-2">
          <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-textSubtle`}>Earnings</p>
          <h2 className={`${isMobile ? 'text-2xl' : 'text-[34px]'} font-semibold leading-tight ${netProfit >= 0 ? 'text-textDefault' : 'text-red-600'}`}>
            {formatCurrency(netProfit)}
          </h2>
          {isLoading && (
            <div className={`${isMobile ? 'text-xs' : 'text-sm'} text-textMuted`}>Loading...</div>
          )}
        </div>
        {/* dropdown button with caret */}
        <DropdownBox
          buttonClassName="!p-0"
          buttonChildren={
            // @ts-ignore (PopperModal injects isShown)
            <RangeButton label={rangeLabel} />
          }
          placement="bottom-end"
          wrapperClassName=""
          dropDownClassName="w-44 overflow-hidden !rounded-2xl !mt-2 !p-1 !drop-shadow-md !border-1 !border-stateSoft/10"
          hasCloseButton={false}
          isWhite
        >
          {(handleClose: VoidFunctionT) => (
            <div className="flex flex-col text-sm">
              {([
                { key: '30', label: 'Last 30 days' },
                { key: '90', label: 'Last 90 days' },
              ] as { key: RangeKey; label: string }[]).map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setRange(key);
                    handleClose();
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-black/5 ${
                    range === key ? 'text-textDefault' : 'text-textMuted'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </DropdownBox>
      </div>

      {/* Chart */}
      <div className="bg-transparent">
        {hasChartData ? (
          <>
            <LineChart 
              totalBetVolume={chartData.totalBetVolume}
              totalGrossEarnings={chartData.totalGrossEarnings}
              totalNetEarnings={chartData.totalNetEarnings}
              isMobile={isMobile}
            />
            {dateRange.start && dateRange.end && (
              <div className={`mt-2 flex items-center justify-between ${isMobile ? 'text-[10px]' : 'text-xs'} text-textMuted`}>
                <span>{dateRange.start}</span>
                <span>{dateRange.end}</span>
              </div>
            )}
          </>
        ) : (
          <div className={`${isMobile ? 'h-[180px]' : 'h-[220px]'} flex items-center justify-center text-textMuted ${isMobile ? 'text-xs' : 'text-sm'}`}>
            {isLoading ? 'Loading chart data...' : 'No chart data available'}
          </div>
        )}
      </div>

      {/* Stats */}
      <StatsDisplay
        stats={stats}
        isMuted
        isMobile={isMobile}
      />

      {/* Table header */}
      <div className="mt-4">
        <h3 className={`${isMobile ? 'text-sm' : 'text-base'} font-medium text-textDefault ${isMobile ? 'mb-2' : 'mb-3'}`}>Earnings table</h3>
        {/* <div className={`flex ${isMobile ? 'flex-col gap-2' : 'items-center justify-between gap-3'}`}>
          <button className={`flex items-center space-x-2 rounded-full border border-dashed border-stateSoft/10 ${isMobile ? 'px-2 py-1 text-xs' : 'px-3 py-1 text-sm'} font-medium text-textMuted ${isMobile ? 'self-start' : ''}`}>
            <MdFilterList size={isMobile ? 12 : 14} />
            <span>Type</span>
          </button>
          <div className={isMobile ? '' : 'ml-auto'}>
            <DropdownBox
              buttonClassName="!p-0"
              buttonChildren={
                // @ts-ignore
                <SortButton label={'Most recent'} />
              }
              placement="bottom-start"
              dropDownClassName="w-44 overflow-hidden !rounded-2xl !mt-2 !p-1 !drop-shadow-md !border-1 !border-stateSoft/10"
              hasCloseButton={false}
              isWhite
            >
              {(handleClose: VoidFunctionT) => (
                <div className="flex flex-col text-sm">
                  {['Most recent', 'Oldest', 'Highest amount'].map((label) => (
                    <button
                      key={label}
                      type="button"
                      onClick={handleClose}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-black/5 text-textDefault"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </DropdownBox>
          </div>
        </div> */}
      </div>

      {/* Table */}
      <EarningsTable events={earningEvents} isMobile={isMobile} />
    </div>
  );
};

export default Earnings;


