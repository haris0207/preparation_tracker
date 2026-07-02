'use client';
import { useEffect, useState } from 'react';

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function TodayFocus() {
  const [stats, setStats] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const today = new Date();
  const dayName = dayNames[today.getDay()];
  const isSaturday = today.getDay() === 6;
  const isSunday = today.getDay() === 0;

  useEffect(() => {
    Promise.all([
      fetch('/api/stats').then(r => r.json()),
      fetch('/api/subjects').then(r => r.json()),
    ]).then(([s, subs]) => { setStats(s); setSubjects(subs); }).catch(() => {});
  }, []);

  const recommended = stats?.recommendedSubjects
    ? subjects.filter(s => stats.recommendedSubjects.includes(s.slug)).slice(0, 3)
    : [];

  if (isSunday) {
    return (
      <section className="card-bg rounded-xl p-6 border-l-4 border-l-accent relative overflow-hidden glow-active">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Sunday Rest + Curiosity</h3>
          <span className="font-label-sm text-label-sm text-on-surface-variant">{dayName}</span>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Take a deep breath. Today is for morning review, light catchup, and exploring items from your <span className="text-accent font-medium">Parking Lot</span>. No heavy study blocks.
        </p>
      </section>
    );
  }

  if (isSaturday) {
    return (
      <section className="card-bg rounded-xl p-6 border-l-4 border-l-accent relative overflow-hidden glow-active">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Weekly Revision Day</h3>
          <span className="font-label-sm text-label-sm text-on-surface-variant">{dayName}</span>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Focus on weak topics, solving PYQs, and running through active notes. Review your progress in <span className="text-accent font-medium">Weekly Review</span>.
        </p>
      </section>
    );
  }

  return (
    <section className="card-bg rounded-xl p-6 border-l-4 border-l-accent relative overflow-hidden glow-active">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Today&apos;s Focus</h3>
        <span className="font-label-sm text-label-sm text-on-surface-variant">{dayName}</span>
      </div>
      
      {recommended.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {recommended.map(s => {
            let dotColor = 'bg-green-500';
            if (s.difficulty === 'medium') dotColor = 'bg-amber-500';
            if (s.difficulty === 'heavy') dotColor = 'bg-rose-500';

            return (
              <span 
                key={s.slug} 
                className="px-3 py-1.5 bg-surface-container rounded-full font-label-sm text-label-sm text-on-surface border border-white/10 flex items-center gap-2"
              >
                <span className={`w-2 h-2 rounded-full ${dotColor} opacity-80`} />
                {s.name} <span className="text-on-surface-variant opacity-70 font-mono text-[10px]">{s.percentage}%</span>
              </span>
            );
          })}
        </div>
      ) : (
        <p className="font-body-md text-body-md text-on-surface-variant">Loading focus subjects...</p>
      )}
    </section>
  );
}
