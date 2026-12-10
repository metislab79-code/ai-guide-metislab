/** 원형 진행 표시. 가운데에 "완료/전체"를 글자로 보여 줍니다. */
export default function ProgressRing({ value, max, label, size = 64 }: { value: number; max: number; label: string; size?: number }) {
  const r = 26;
  const len = 2 * Math.PI * r;
  const ratio = max > 0 ? Math.min(1, value / max) : 0;
  return (
    <span role="img" aria-label={`${label} ${max}개 중 ${value}개`} className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden className="-rotate-90">
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C9D72A" />
            <stop offset="55%" stopColor="#3FB8B0" />
            <stop offset="100%" stopColor="#0A9FD6" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--c-fill)" strokeWidth="8" />
        <circle cx="32" cy="32" r={r} fill="none" stroke="url(#ring-grad)" strokeWidth="8" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - ratio)} style={{ transition: 'stroke-dashoffset 600ms ease' }} />
      </svg>
      <span aria-hidden className="absolute inset-0 flex items-center justify-center text-[15px] font-extrabold">{value}/{max}</span>
    </span>
  );
}
