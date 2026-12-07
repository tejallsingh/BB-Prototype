import { useMemo, useState } from 'react';
import { ConstructionSite, WorkerProfile } from '../types/platform';

interface WorkforceDistributionPieChartProps {
  workers: WorkerProfile[];
  sites: ConstructionSite[];
}

type TradeCategory = 'Labourers' | 'Masons' | 'Electricians' | 'Carpenters' | 'Painters';

const TRADE_BUCKETS: Array<{
  category: TradeCategory;
  color: string;
}> = [
  { category: 'Labourers', color: '#1565C0' },
  { category: 'Masons', color: '#F57C00' },
  { category: 'Electricians', color: '#FBC02D' },
  { category: 'Carpenters', color: '#6D6D6D' },
  { category: 'Painters', color: '#0288D1' },
];

function classifyTrade(rawTrade: string): TradeCategory {
  const t = rawTrade.trim().toLowerCase();
  if (t.includes('mason')) return 'Masons';
  if (t.includes('electric')) return 'Electricians';
  if (t.includes('carpent')) return 'Carpenters';
  if (t.includes('paint')) return 'Painters';
  return 'Labourers';
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArcWedge(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number
) {
  const outerStart = polarToCartesian(cx, cy, outerR, endAngle);
  const outerEnd = polarToCartesian(cx, cy, outerR, startAngle);
  const innerStart = polarToCartesian(cx, cy, innerR, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    'M',
    outerStart.x,
    outerStart.y,
    'A',
    outerR,
    outerR,
    0,
    largeArc,
    0,
    outerEnd.x,
    outerEnd.y,
    'L',
    innerEnd.x,
    innerEnd.y,
    'A',
    innerR,
    innerR,
    0,
    largeArc,
    1,
    innerStart.x,
    innerStart.y,
    'Z',
  ].join(' ');
}

export function WorkforceDistributionPieChart({
  workers,
  sites,
}: WorkforceDistributionPieChartProps) {
  const [siteFilter, setSiteFilter] = useState<string>('all');
  const [activeTrade, setActiveTrade] = useState<TradeCategory | null>(null);

  const filteredWorkers = useMemo(() => {
    if (siteFilter === 'all') return workers;
    return workers.filter((w) => w.siteId === siteFilter);
  }, [workers, siteFilter]);

  const distribution = useMemo(() => {
    const counts: Record<TradeCategory, number> = {
      Labourers: 0,
      Masons: 0,
      Electricians: 0,
      Carpenters: 0,
      Painters: 0,
    };

    for (const w of filteredWorkers) {
      counts[classifyTrade(w.trade)] += 1;
    }

    const total = filteredWorkers.length;
    let currentAngle = 0;

    return TRADE_BUCKETS.map((bucket) => {
      const count = counts[bucket.category];
      const share = total > 0 ? (count / total) * 100 : 0;
      const sweep = total > 0 ? (count / total) * 360 : 0;
      const startAngle = currentAngle;
      const endAngle = currentAngle + sweep;
      currentAngle = endAngle;

      return {
        ...bucket,
        count,
        share,
        startAngle,
        endAngle,
      };
    });
  }, [filteredWorkers]);

  const totalWorkers = filteredWorkers.length;
  const activeSlice = activeTrade
    ? distribution.find((d) => d.category === activeTrade) ?? null
    : null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 h-full flex flex-col justify-between">
      {/* Header & Site Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Workforce Distribution</h3>
          <p className="text-sm text-[#6D6D6D] mt-0.5">
            Live trade mix synced with active worker roster
          </p>
        </div>

        <select
          value={siteFilter}
          onChange={(e) => {
            setSiteFilter(e.target.value);
            setActiveTrade(null);
          }}
          aria-label="Filter workforce distribution by site"
          className="h-9 px-3 rounded-lg border border-slate-200 bg-[#FAFAFA] text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1565C0] shrink-0 self-start sm:self-auto"
        >
          <option value="all">All Sites ({workers.length})</option>
          {sites.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Pie Chart + Interactive Legend */}
      {totalWorkers === 0 ? (
        <div className="py-14 text-center text-sm text-[#6D6D6D]">
          No workers registered for this site yet. Register workers in the Contractor Desk to
          populate the trade distribution.
        </div>
      ) : (
        <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center flex-1">
          {/* Interactive SVG Pie/Donut Chart */}
          <div className="relative flex items-center justify-center">
            <svg
              viewBox="0 0 220 220"
              className="w-52 h-52 select-none"
              role="img"
              aria-label="Workforce distribution pie chart by trade"
            >
              {distribution.map((slice) => {
                if (slice.count === 0) return null;
                const isSelected = activeTrade === slice.category;
                const isDimmed = activeTrade !== null && !isSelected;

                // Full 360° single-category edge case
                if (slice.count === totalWorkers) {
                  return (
                    <circle
                      key={slice.category}
                      cx="110"
                      cy="110"
                      r="74"
                      fill="none"
                      stroke={slice.color}
                      strokeWidth="36"
                      className="cursor-pointer transition-opacity duration-150"
                      onMouseEnter={() => setActiveTrade(slice.category)}
                      onMouseLeave={() => setActiveTrade(null)}
                      onClick={() =>
                        setActiveTrade((prev) =>
                          prev === slice.category ? null : slice.category
                        )
                      }
                    />
                  );
                }

                const pathData = describeArcWedge(
                  110,
                  110,
                  isSelected ? 96 : 92,
                  56,
                  slice.startAngle,
                  slice.endAngle
                );

                return (
                  <path
                    key={slice.category}
                    d={pathData}
                    fill={slice.color}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    opacity={isDimmed ? 0.35 : 1}
                    className="cursor-pointer transition-all duration-150"
                    onMouseEnter={() => setActiveTrade(slice.category)}
                    onMouseLeave={() => setActiveTrade(null)}
                    onClick={() =>
                      setActiveTrade((prev) =>
                        prev === slice.category ? null : slice.category
                      )
                    }
                  >
                    <title>
                      {slice.category}: {slice.count} ({slice.share.toFixed(1)}%)
                    </title>
                  </path>
                );
              })}

              {/* Center Readout */}
              <text
                x="110"
                y="104"
                textAnchor="middle"
                className="fill-slate-900 text-2xl font-bold font-mono tabular-nums"
              >
                {activeSlice ? activeSlice.count : totalWorkers}
              </text>
              <text
                x="110"
                y="124"
                textAnchor="middle"
                className="fill-[#6D6D6D] text-[11px] font-medium"
              >
                {activeSlice
                  ? `${activeSlice.category} (${activeSlice.share.toFixed(0)}%)`
                  : 'Rostered Trades'}
              </text>
            </svg>
          </div>

          {/* Unboxed Tabular Legend */}
          <div className="divide-y divide-slate-100">
            {distribution.map((item) => {
              const isSelected = activeTrade === item.category;
              return (
                <button
                  key={item.category}
                  type="button"
                  onMouseEnter={() => setActiveTrade(item.category)}
                  onMouseLeave={() => setActiveTrade(null)}
                  onClick={() =>
                    setActiveTrade((prev) =>
                      prev === item.category ? null : item.category
                    )
                  }
                  className={`w-full py-2.5 px-2 flex items-center justify-between gap-3 text-left rounded-md transition-colors cursor-pointer ${
                    isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-xs shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm font-medium text-slate-800 truncate">
                      {item.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 font-mono tabular-nums text-xs shrink-0">
                    <span className="font-bold text-slate-900">{item.count}</span>
                    <span className="text-[#6D6D6D] w-11 text-right">
                      {item.share.toFixed(0)}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
