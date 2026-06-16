interface ProgressRingProps {
  done: number;
  total: number;
  size?: number;
  stroke?: number;
}

/** Daily progress ring — the heart of the "garden" summary. */
export function ProgressRing({ done, total, size = 132, stroke = 12 }: ProgressRingProps) {
  const ratio = total === 0 ? 1 : done / total;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - ratio);
  const complete = total > 0 && done >= total;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-seed-200/70 dark:stroke-bark-700"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-seed-500 transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-seed-900 dark:text-seed-100">
          {done}/{total}
        </span>
        <span className="text-xs font-medium text-bark-400">
          {complete ? 'all done 🌳' : 'today'}
        </span>
      </div>
    </div>
  );
}
