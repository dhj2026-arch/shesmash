export function Mascot({
  mood = "happy",
  className = "",
}: {
  mood?: "happy" | "oops";
  className?: string;
}) {
  return (
    <svg viewBox="0 0 120 150" className={className} aria-hidden="true">
      <g strokeLinejoin="round" stroke="#5a0f2e" strokeWidth="4">
        <path d="M60 78 L18 14 Q32 4 44 10 Z" fill="#e9799c" />
        <path d="M60 78 L44 8 Q60 0 76 8 Z" fill="#c2185b" />
        <path d="M60 78 L76 10 Q88 4 102 14 Z" fill="#5a0f2e" />
        <path d="M34 66 Q60 76 86 66" fill="none" strokeWidth="5" />
        <path d="M30 56 Q60 66 90 56" fill="none" strokeWidth="3" strokeOpacity="0.5" />
        <circle cx="60" cy="108" r="34" fill="#ffffff" />
      </g>
      <circle cx="40" cy="116" r="6" fill="#feb3c8" />
      <circle cx="80" cy="116" r="6" fill="#feb3c8" />
      <g fill="#2a0a16" className="plume-blink">
        <ellipse cx="48" cy="102" rx="5" ry="7" />
        <ellipse cx="72" cy="102" rx="5" ry="7" />
      </g>
      <circle cx="50" cy="99" r="1.8" fill="#fff" />
      <circle cx="74" cy="99" r="1.8" fill="#fff" />
      {mood === "happy" ? (
        <path
          d="M48 118 Q60 130 72 118"
          fill="none"
          stroke="#2a0a16"
          strokeWidth="4"
          strokeLinecap="round"
        />
      ) : (
        <ellipse cx="60" cy="122" rx="6" ry="7" fill="#2a0a16" />
      )}
    </svg>
  );
}

export function Bubble({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="flex items-end gap-3">
      <Mascot className="motion-safe:animate-bob h-16 w-14 shrink-0" />
      <p
        className={`relative rounded-2xl rounded-bl-sm bg-wine px-4 py-3 text-sm font-medium text-pink shadow-[0_12px_30px_-18px_rgba(90,15,45,0.6)] ${className}`}
      >
        {children}
      </p>
    </div>
  );
}
