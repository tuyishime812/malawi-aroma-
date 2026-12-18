export default function BottleArt({ product, size = 120 }) {
  const p = product;
  const id = `g${p.id}`;
  return (
    <svg viewBox="0 0 100 120" width={size} height={size * 1.2} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.accent} />
          <stop offset="100%" stopColor={p.accentDeep} />
        </linearGradient>
      </defs>
      <rect x="40" y="6" width="20" height="14" rx="3" fill="#2a2a2a" />
      <rect x="46" y="20" width="8" height="8" fill="#888" />
      <rect x="18" y="28" width="64" height="84" rx="14" fill={`url(#${id})`} stroke="rgba(0,0,0,.35)" strokeWidth="1.5" />
      <rect x="24" y="36" width="8" height="60" rx="4" fill="#fff" opacity=".35" />
      <text x="50" y="76" textAnchor="middle" fontFamily="Cormorant Garamond,serif" fontWeight="700" fontSize="11" fill="#fff">
        AMP
      </text>
    </svg>
  );
}
