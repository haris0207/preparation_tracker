'use client';
import { useState, useEffect } from 'react';

const phases = [
  { name: 'Phase 1: Foundation (C, Logic, Digital, Maths)', start: new Date(2026, 6, 1), end: new Date(2026, 7, 1) },
  { name: 'Phase 2: Core (DSA, COA)', start: new Date(2026, 7, 1), end: new Date(2026, 8, 1) },
  { name: 'Phase 3: Logic Theory (TOC)', start: new Date(2026, 8, 1), end: new Date(2026, 9, 1) },
  { name: 'Phase 4: Systems & Data (OS, DBMS)', start: new Date(2026, 9, 1), end: new Date(2026, 10, 1) },
  { name: 'Phase 5: Networks & Compiler (CN, CD)', start: new Date(2026, 10, 1), end: new Date(2026, 11, 1) },
  { name: 'Phase 6: Revision & Aptitude (GA, PYQs)', start: new Date(2026, 11, 1), end: new Date(2027, 0, 1) },
  { name: 'Phase 7: Full Mock Tests & Practice', start: new Date(2027, 0, 1), end: new Date(2027, 1, 15) },
];

export default function Timeline() {
  const [currentPhase, setCurrentPhase] = useState('');
  const [daysRemaining, setDaysRemaining] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const now = new Date();
    // Find matching phase
    const matched = phases.find(p => now >= p.start && now < p.end) || phases[phases.length - 1];
    setCurrentPhase(matched.name);

    // Calculate days remaining to syllabus deadline (Nov 30, 2026)
    const deadline = new Date(2026, 10, 30);
    const timeDiff = deadline - now;
    const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    setDaysRemaining(Math.max(0, days));

    // Calculate timeline progress (Jul 1 2026 to Feb 1 2027)
    const start = new Date(2026, 6, 1);
    const end = new Date(2027, 1, 1);
    const totalDuration = end - start;
    const elapsed = now - start;
    setProgress(Math.min(100, Math.max(0, (elapsed / totalDuration) * 100)));
  }, []);

  return (
    <section className="card-bg rounded-xl p-6 flex flex-col gap-4">
      <div className="flex justify-between items-end mb-1">
        <h3 className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider text-xs">
          {currentPhase}
        </h3>
        <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
          {daysRemaining > 0 ? `${daysRemaining} Days to Syllabus Finish` : 'Syllabus Deadline Passed'}
        </span>
      </div>
      
      {/* Progress track */}
      <div className="relative h-2 w-full bg-surface-container rounded-full overflow-hidden">
        <div 
          className="absolute top-0 left-0 h-full progress-gradient rounded-full transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex justify-between text-xs text-on-surface-variant font-label-caps opacity-65">
        <span>Jul 2026</span>
        <span>Sep 2026</span>
        <span>Nov 2026</span>
        <span>Feb 2027</span>
      </div>
    </section>
  );
}
