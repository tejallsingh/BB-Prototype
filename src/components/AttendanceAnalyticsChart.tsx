import { useState } from 'react';
import { AttendanceChartPoint, ConstructionSite } from '../types/platform';

interface AttendanceAnalyticsChartProps {
  data: AttendanceChartPoint[];
  sites: ConstructionSite[];
}

export function AttendanceAnalyticsChart({ data, sites }: AttendanceAnalyticsChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(data.length - 1);
  const [chartMode, setChartMode] = useState<'trend' | 'sites'>('trend');

  const maxVal = Math.max(...data.map((d) => d.registered), 180);
  const chartHeight = 220;
  const chartWidth = 680;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 34;
  const innerW = chartWidth - padLeft - padRight;
  const innerH = chartHeight - padTop - padBottom;

  const activePoint = hoveredIdx !== null ? data[hoveredIdx] : data[data.length - 1];

  const getY = (val: number) => padTop + innerH - (val / maxVal) * innerH;
  const groupW = innerW / data.length;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 h-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Site Attendance &amp; Photo Verification Analytics
          </h3>
          <p className="text-sm text-[#6D6D6D] mt-0.5">
            Registered muster vs digital check-ins vs Agnes AI site photo headcount
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0 self-start">
          <button
            type="button"
            onClick={() => setChartMode('trend')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              chartMode === 'trend'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-[#6D6D6D] hover:text-slate-900'
            }`}
          >
            7-Day Attendance
          </button>
          <button
            type="button"
            onClick={() => setChartMode('sites')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              chartMode === 'sites'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-[#6D6D6D] hover:text-slate-900'
            }`}
          >
            By Project Site
          </button>
        </div>
      </div>

      {chartMode === 'trend' ? (
        <div className="pt-5">
          {/* Interactive readout strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5 pb-4 border-b border-slate-100">
            <div>
              <div className="text-xs text-[#6D6D6D]">Selected Date</div>
              <div className="text-base font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
                {activePoint.day}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6D6D6D]">Registered</div>
              <div className="text-base font-semibold text-slate-700 font-mono tabular-nums mt-0.5">
                {activePoint.registered} workers
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6D6D6D]">Checked In</div>
              <div className="text-base font-semibold text-[#1565C0] font-mono tabular-nums mt-0.5">
                {activePoint.checkedIn} workers
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6D6D6D]">Photo Verified / Gap</div>
              <div className="text-base font-semibold font-mono tabular-nums mt-0.5 flex items-center gap-2">
                <span className="text-[#F57C00]">{activePoint.photoVerified}</span>
                <span className="text-slate-300">/</span>
                <span className={activePoint.discrepancies > 5 ? 'text-[#D32F2F]' : 'text-[#6D6D6D]'}>
                  {activePoint.discrepancies} gap
                </span>
              </div>
            </div>
          </div>

          {/* Responsive SVG Chart */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full min-w-[520px] h-auto select-none"
              role="img"
              aria-label="7-day site attendance verification bar chart"
            >
              {/* Horizontal grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const val = Math.round(maxVal * ratio);
                const y = getY(val);
                return (
                  <g key={ratio}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={chartWidth - padRight}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray={ratio === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#6D6D6D] text-[10px] font-mono tabular-nums"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Bars per day */}
              {data.map((pt, idx) => {
                const xCenter = padLeft + groupW * idx + groupW / 2;
                const barW = 14;
                const isHovered = hoveredIdx === idx;

                const regH = innerH - (getY(pt.registered) - padTop);
                const chkH = innerH - (getY(pt.checkedIn) - padTop);
                const verH = innerH - (getY(pt.photoVerified) - padTop);

                return (
                  <g
                    key={pt.day}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onClick={() => setHoveredIdx(idx)}
                  >
                    {/* Hover highlight band */}
                    <rect
                      x={padLeft + groupW * idx + 4}
                      y={padTop}
                      width={groupW - 8}
                      height={innerH}
                      rx="6"
                      fill={isHovered ? '#F1F5F9' : 'transparent'}
                    />

                    {/* Registered bar */}
                    <rect
                      x={xCenter - barW * 1.6}
                      y={getY(pt.registered)}
                      width={barW}
                      height={regH}
                      rx="3"
                      fill="#CBD5E1"
                    />

                    {/* Checked-in bar */}
                    <rect
                      x={xCenter - barW * 0.5}
                      y={getY(pt.checkedIn)}
                      width={barW}
                      height={chkH}
                      rx="3"
                      fill="#1565C0"
                    />

                    {/* Photo-verified bar */}
                    <rect
                      x={xCenter + barW * 0.6}
                      y={getY(pt.photoVerified)}
                      width={barW}
                      height={verH}
                      rx="3"
                      fill={pt.discrepancies >= 8 ? '#D32F2F' : '#F57C00'}
                    />

                    {/* Day label */}
                    <text
                      x={xCenter}
                      y={chartHeight - 10}
                      textAnchor="middle"
                      className={`text-[11px] font-mono ${
                        isHovered ? 'fill-slate-900 font-semibold' : 'fill-[#6D6D6D]'
                      }`}
                    >
                      {pt.day}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Clean Legend */}
          <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-[#6D6D6D]">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-xs bg-slate-300 inline-block" />
              <span>Registered Muster</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-xs bg-[#1565C0] inline-block" />
              <span>Worker Check-Ins</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-xs bg-[#F57C00] inline-block" />
              <span>Agnes Photo-Verified</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-xs bg-[#D32F2F] inline-block" />
              <span>Variance Alert (&ge; 8 Gap)</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="pt-5 space-y-4">
          {sites.map((site) => {
            const checkPct = site.registeredWorkers
              ? Math.round((site.checkedInToday / site.registeredWorkers) * 100)
              : 0;
            const photoPct = site.registeredWorkers
              ? Math.round((site.photoVerifiedCount / site.registeredWorkers) * 100)
              : 0;

            return (
              <div key={site.id} className="pb-4 border-b border-slate-100 last:border-b-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <div>
                    <span className="text-sm font-semibold text-slate-900">{site.name}</span>
                    <span className="text-xs text-[#6D6D6D] ml-2">· {site.location}</span>
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-700">
                    {site.photoVerifiedCount} photo-verified / {site.checkedInToday} checked-in /{' '}
                    {site.registeredWorkers} registered
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-[#1565C0] transition-all duration-300"
                      style={{ width: `${Math.min(100, checkPct)}%` }}
                      title={`Checked in: ${checkPct}%`}
                    />
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                    <div
                      className={`h-full transition-all duration-300 ${
                        site.complianceScore < 85 ? 'bg-[#D32F2F]' : 'bg-[#F57C00]'
                      }`}
                      style={{ width: `${Math.min(100, photoPct)}%` }}
                      title={`Photo verified: ${photoPct}%`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
