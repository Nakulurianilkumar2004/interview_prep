// A small smooth area chart drawn from real numbers. Colour comes from
// `currentColor`, so callers set it with a text-* class.
export function Sparkline({
  values,
  id,
  className,
}: {
  values: number[];
  id: string;
  className?: string;
}) {
  const w = 200;
  const h = 48;
  const padX = 2;
  const top = 8;
  const bottom = 4;
  const data = values.length > 1 ? values : [0, 0];
  const max = Math.max(1, ...data);

  const pts = data.map((v, i) => [
    padX + (i * (w - 2 * padX)) / (data.length - 1),
    h - bottom - (v / max) * (h - top - bottom),
  ]);

  // Smooth S-curves between points.
  let line = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mid = x0 + (x1 - x0) / 2;
    line += ` C ${mid} ${y0}, ${mid} ${y1}, ${x1} ${y1}`;
  }
  const area = `${line} L ${pts[pts.length - 1][0]} ${h} L ${pts[0][0]} ${h} Z`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      aria-hidden
      className={className}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
