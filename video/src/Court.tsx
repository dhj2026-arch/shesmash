// Top-down court at 50 units per metre: 13.40 m × 6.10 m.
export const COURT = {
  length: 670,
  width: 305,
  net: 335,
  singlesSide: 23,
  shortService: 99,
  doublesLongService: 38,
  centre: 152.5,
} as const;

const WINE = "#5a0f2e";

export function Court({
  label,
  under,
  children,
  className = "",
}: {
  label: string;
  under?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  const { length: L, width: W, net, singlesSide: s, shortService, doublesLongService: d, centre } = COURT;
  const frontA = net - shortService;
  const frontB = net + shortService;
  return (
    <svg viewBox="-24 -30 718 365" className={className} width="100%" role="img" aria-label={label}>
      <rect x="0" y="0" width={L} height={W} rx="4" fill="#fff0f4" />
      {under}
      <g fill="none" stroke={WINE} strokeWidth="3">
        <rect x="0" y="0" width={L} height={W} />
        <line x1="0" y1={s} x2={L} y2={s} />
        <line x1="0" y1={W - s} x2={L} y2={W - s} />
        <line x1={frontA} y1="0" x2={frontA} y2={W} />
        <line x1={frontB} y1="0" x2={frontB} y2={W} />
        <line x1={d} y1="0" x2={d} y2={W} />
        <line x1={L - d} y1="0" x2={L - d} y2={W} />
        <line x1="0" y1={centre} x2={frontA} y2={centre} />
        <line x1={frontB} y1={centre} x2={L} y2={centre} />
      </g>
      <line x1={net} y1="-16" x2={net} y2={W + 16} stroke={WINE} strokeWidth="8" strokeLinecap="round" />
      <line x1={net} y1="-16" x2={net} y2={W + 16} stroke="#fff" strokeWidth="2" strokeDasharray="6 6" />
      {children}
    </svg>
  );
}
