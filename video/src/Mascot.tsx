export const C = {
  wine: "#5a0f2e",
  wineDeep: "#3d0820",
  pink: "#feb3c8",
  hot: "#e9799c",
  magenta: "#c2185b",
  blush: "#fff0f4",
  cream: "#fff7f3",
  skin: "#ffd9c7",
  ink: "#2a0a16",
};

export function Mascot({
  mood = "happy",
  mouth = 0,
  blink = false,
  size = 240,
}: {
  mood?: "happy" | "oops";
  mouth?: number;
  blink?: boolean;
  size?: number;
}) {
  const eyeRy = blink ? 1 : 7;
  return (
    <svg viewBox="0 0 120 150" width={size} height={size * 1.25}>
      <g strokeLinejoin="round" stroke={C.wine} strokeWidth="4">
        <path d="M60 78 L18 14 Q32 4 44 10 Z" fill={C.hot} />
        <path d="M60 78 L44 8 Q60 0 76 8 Z" fill={C.magenta} />
        <path d="M60 78 L76 10 Q88 4 102 14 Z" fill={C.wine} />
        <path d="M34 66 Q60 76 86 66" fill="none" strokeWidth="5" />
        <circle cx="60" cy="108" r="34" fill="#ffffff" />
      </g>
      <circle cx="40" cy="116" r="6" fill={C.pink} />
      <circle cx="80" cy="116" r="6" fill={C.pink} />
      {mood === "oops" ? (
        <g stroke={C.ink} strokeWidth="3.5" strokeLinecap="round">
          <path d="M43 97 L53 105 M53 97 L43 105" />
          <path d="M67 97 L77 105 M77 97 L67 105" />
        </g>
      ) : (
        <g fill={C.ink}>
          <ellipse cx="48" cy="102" rx="5" ry={eyeRy} />
          <ellipse cx="72" cy="102" rx="5" ry={eyeRy} />
          {!blink && (
            <>
              <circle cx="50" cy="99" r="1.8" fill="#fff" />
              <circle cx="74" cy="99" r="1.8" fill="#fff" />
            </>
          )}
        </g>
      )}
      {mouth > 0.08 ? (
        <g>
          <path d={`M47 116 Q60 ${118 + 16 * mouth} 73 116 Q60 ${119 + 2 * mouth} 47 116 Z`} fill={C.ink} />
          <ellipse cx="60" cy={117 + 9 * mouth} rx={5 + 2 * mouth} ry={2 + 2 * mouth} fill={C.hot} />
        </g>
      ) : mood === "oops" ? (
        <path d="M49 124 Q60 116 71 124" fill="none" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      ) : (
        <path d="M48 118 Q60 130 72 118" fill="none" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function Shuttle({ x = 0, y = 0, rotate = 0, scale = 1 }: { x?: number; y?: number; rotate?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path d="M-2 -5 L-20 -11 L-20 11 L-2 5 Z" fill="#fff" stroke={C.wine} strokeWidth="2" strokeLinejoin="round" />
      <path d="M-8 -7 L-8 7 M-14 -9 L-14 9" stroke={C.wine} strokeWidth="1" />
      <circle cx="0" cy="0" r="6" fill={C.hot} stroke={C.wine} strokeWidth="2" />
    </g>
  );
}
