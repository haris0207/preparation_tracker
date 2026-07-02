'use client';
import { useEffect, useState } from 'react';

export default function ProgressRing({ percentage = 0, size = 80, strokeWidth = 5, color }) {
  const [animatedPct, setAnimatedPct] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedPct / 100) * circumference;

  const autoColor = color || (
    percentage > 66 ? 'var(--green)' :
    percentage > 33 ? 'var(--amber)' :
    percentage > 0 ? 'var(--text-secondary)' :
    'var(--text-tertiary)'
  );

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedPct(percentage), 50);
    return () => clearTimeout(timer);
  }, [percentage]);

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke="var(--bg-surface-hover)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={autoColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: `stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1), stroke var(--transition)` }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: size * 0.2, fontWeight: 600,
        color: 'var(--text-secondary)',
        fontVariantNumeric: 'tabular-nums',
      }}>
        {Math.round(animatedPct)}%
      </div>
    </div>
  );
}
