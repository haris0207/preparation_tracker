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

  const recommendedSlugs = stats?.recommendedSubjects || [];
  const activeSubjects = subjects.filter(s => recommendedSlugs.includes(s.slug));
  
  // Separate into pinned vs recommended
  const pinnedSubjects = activeSubjects.filter(s => s.isPinned);
  const secondarySubjects = activeSubjects.filter(s => !s.isPinned);

  if (isSunday) {
    return (
      <section className="card-bg rounded-xl p-6 border-l-4 border-l-accent relative overflow-hidden glow-active h-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Sunday Rest + Curiosity</h3>
          <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">{dayName}</span>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Take a deep breath. Today is for morning review, light catchup, and exploring items from your <span className="text-accent font-medium">Parking Lot</span>. No heavy study blocks.
        </p>
      </section>
    );
  }

  if (isSaturday) {
    return (
      <section className="card-bg rounded-xl p-6 border-l-4 border-l-accent relative overflow-hidden glow-active h-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Weekly Revision Day</h3>
          <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">{dayName}</span>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Focus on weak topics, solving PYQs, and running through active notes. Review your progress in <span className="text-accent font-medium">Weekly Review</span>.
        </p>
      </section>
    );
  }

  return (
    <section className="card-bg rounded-xl p-6 border-l-4 border-l-accent relative overflow-hidden glow-active h-full">
      <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-3">
        <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Today&apos;s Focus</h3>
        <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">{dayName}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Side: Pinned Focus (Primary) */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs text-on-surface-variant uppercase tracking-wider font-mono">
            <span className="material-symbols-outlined text-sm text-accent filled-icon">push_pin</span>
            Pinned Priorities
          </div>
          
          {pinnedSubjects.length > 0 ? (
            <div className="flex flex-col gap-2">
              {pinnedSubjects.map(s => {
                let dotColor = 'bg-green-500';
                if (s.difficulty === 'medium') dotColor = 'bg-amber-500';
                if (s.difficulty === 'heavy') dotColor = 'bg-rose-500';

                return (
                  <div 
                    key={s.slug} 
                    className="px-3 py-2 bg-white/5 rounded-lg border border-white/10 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                      <span className="font-body-md text-body-md text-on-surface font-semibold truncate">{s.name}</span>
                    </div>
                    <span className="text-on-surface-variant text-[11px] font-mono shrink-0">{s.percentage}%</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-xs text-on-surface-variant/60 italic py-2">
              No subjects pinned. Hover subject cards below and click the pin icon to set today&apos;s focus.
            </div>
          )}
        </div>

        {/* Right Side: Recommended Focus (Secondary) */}
        <div className="space-y-3 md:border-l md:border-white/5 md:pl-6">
          <div className="flex items-center gap-1.5 text-xs text-on-surface-variant uppercase tracking-wider font-mono">
            <span className="material-symbols-outlined text-sm">schedule</span>
            Month Suggestions
          </div>

          {secondarySubjects.length > 0 ? (
            <div className="flex flex-col gap-2">
              {secondarySubjects.map(s => {
                let dotColor = 'bg-green-500';
                if (s.difficulty === 'medium') dotColor = 'bg-amber-500';
                if (s.difficulty === 'heavy') dotColor = 'bg-rose-500';

                return (
                  <div 
                    key={s.slug} 
                    className="px-3 py-2 bg-surface-container rounded-lg border border-white/5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className={`w-1.5 h-1.5 rounded-full ${dotColor} opacity-60`} />
                      <span className="font-body-md text-body-md text-on-surface-variant truncate">{s.name}</span>
                    </div>
                    <span className="text-on-surface-variant/60 text-[10px] font-mono shrink-0">{s.percentage}%</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-xs text-on-surface-variant/60 italic py-2">
              All active subjects are pinned.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
