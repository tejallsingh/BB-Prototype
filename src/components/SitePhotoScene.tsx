interface SitePhotoSceneProps {
  variant?: 'masonry' | 'scaffolding' | 'foundation';
  detectedCount: number;
  siteName: string;
}

export function SitePhotoScene({
  variant = 'masonry',
  detectedCount,
  siteName,
}: SitePhotoSceneProps) {
  const skyGrad =
    variant === 'masonry'
      ? 'from-sky-100 via-slate-100 to-amber-50'
      : variant === 'scaffolding'
        ? 'from-blue-100 via-slate-100 to-slate-200'
        : 'from-slate-200 via-stone-100 to-orange-50';

  return (
    <div
      className={`relative w-full h-44 rounded-xl overflow-hidden border border-slate-200 bg-gradient-to-b ${skyGrad}`}
      role="img"
      aria-label={`Site muster snapshot at ${siteName} showing ${detectedCount} detected workers`}
    >
      <svg viewBox="0 0 420 180" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
        {/* Background structure / crane */}
        <rect x="0" y="138" width="420" height="42" fill="#94A3B8" opacity="0.35" />
        <rect x="28" y="42" width="145" height="96" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
        <rect x="195" y="28" width="185" height="110" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />

        {/* Scaffolding grid lines */}
        {[58, 78, 98, 118].map((y) => (
          <line key={y} x1="195" y1={y} x2="380" y2={y} stroke="#64748B" strokeWidth="1" opacity="0.7" />
        ))}
        {[220, 255, 290, 325, 360].map((x) => (
          <line key={x} x1={x} y1="28" x2={x} y2="138" stroke="#64748B" strokeWidth="1" opacity="0.7" />
        ))}

        {/* Tower crane silhouette */}
        <line x1="95" y1="12" x2="95" y2="138" stroke="#1565C0" strokeWidth="3" opacity="0.65" />
        <line x1="45" y1="20" x2="180" y2="20" stroke="#1565C0" strokeWidth="2.5" opacity="0.65" />
        <line x1="155" y1="20" x2="155" y2="48" stroke="#F57C00" strokeWidth="1.5" />

        {/* Detected worker silhouettes with yellow hardhats & safety vests + AI bounding boxes */}
        {[
          { x: 54, y: 112, helmet: '#FBC02D', vest: '#F57C00' },
          { x: 96, y: 115, helmet: '#FBC02D', vest: '#F57C00' },
          { x: 142, y: 110, helmet: '#FBC02D', vest: '#1565C0' },
          { x: 215, y: 114, helmet: '#FBC02D', vest: '#F57C00' },
          { x: 258, y: 112, helmet: '#FBC02D', vest: '#F57C00' },
          { x: 302, y: 115, helmet: '#FBC02D', vest: '#F57C00' },
          { x: 344, y: 113, helmet: '#FFFFFF', vest: '#1565C0' },
        ].map((worker, idx) => (
          <g key={idx}>
            {/* Agnes AI detection bounding box */}
            <rect
              x={worker.x - 12}
              y={worker.y - 16}
              width="24"
              height="40"
              rx="2"
              fill="none"
              stroke="#1565C0"
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
            {/* Hardhat */}
            <path d={`M ${worker.x - 6} ${worker.y - 6} A 6 6 0 0 1 ${worker.x + 6} ${worker.y - 6} Z`} fill={worker.helmet} />
            {/* Head */}
            <circle cx={worker.x} cy={worker.y - 2} r="4" fill="#475569" />
            {/* Safety Vest Torso */}
            <rect x={worker.x - 7} y={worker.y + 3} width="14" height="17" rx="3" fill={worker.vest} />
            <line x1={worker.x - 6} y1={worker.y + 10} x2={worker.x + 6} y2={worker.y + 10} stroke="#FAFAFA" strokeWidth="1.5" />
          </g>
        ))}
      </svg>

      {/* Scrim overlay at bottom with clean unboxed telemetry */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent px-3 py-2 flex items-center justify-between text-xs text-white">
        <span className="font-medium truncate">{siteName}</span>
        <span className="font-mono tabular-nums text-amber-300 shrink-0">
          {detectedCount} detected
        </span>
      </div>
    </div>
  );
}
