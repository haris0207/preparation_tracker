'use client';
import { useEffect, useState } from 'react';

export default function QuickStats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch('/api/stats')
      .then(r => r.json())
      .then(setStats)
      .catch(() => {});
  }, []);

  if (!stats) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton h-24" />
        ))}
      </div>
    );
  }

  const items = [
    { label: 'Today', value: stats.todayHours, suffix: 'h' },
    { label: 'This Week', value: stats.weeklyHours, suffix: 'h' },
    { label: 'Streak', value: stats.streak, suffix: 'd' },
    { label: 'Overall', value: stats.overallProgress, suffix: '%' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {items.map((item, i) => (
        <div key={i} className="card-bg rounded-xl p-6 flex flex-col justify-center items-center text-center">
          <span className="font-label-caps text-label-caps text-on-surface-variant text-[11px] mb-2 uppercase tracking-wider">
            {item.label}
          </span>
          <span className="font-headline-lg text-headline-lg font-bold text-on-surface">
            {item.value}
            <span className="text-sm font-normal text-on-surface-variant ml-0.5">{item.suffix}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
