'use client';
import { useRouter } from 'next/navigation';

export default function SubjectCard({ subject, currentPhase = 1 }) {
  const router = useRouter();
  const { name, slug, totalHours, hoursCompleted = 0, percentage = 0, difficulty, phase, chapters = [], isPinned } = subject;

  // A subject is locked if its phase is higher than the current active phase
  const isLocked = phase > currentPhase;

  let dotColor = 'bg-green-500';
  if (difficulty === 'medium') dotColor = 'bg-amber-500';
  if (difficulty === 'heavy') dotColor = 'bg-rose-500';

  const handleClick = () => {
    if (!isLocked) {
      router.push(`/subject/${slug}`);
    }
  };

  const handlePinToggle = async (e) => {
    e.stopPropagation();
    try {
      const res = await fetch('/api/subjects', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, updates: { isPinned: !isPinned } }),
      });
      if (res.ok) {
        window.dispatchEvent(new CustomEvent('refresh-data'));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Calculate SVG stroke offset
  const radius = 15.9155;
  const circumference = 2 * Math.PI * radius; // ≈ 100
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div 
      onClick={handleClick} 
      className={`card-bg rounded-xl p-5 flex flex-col gap-4 hover:border-white/20 transition-all cursor-pointer group relative ${
        isLocked ? 'opacity-50 cursor-not-allowed' : ''
      }`}
      role="button" 
      tabIndex={0} 
      id={`subject-card-${slug}`}
    >
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2 pr-6">
          {!isLocked ? (
            <span className={`w-2 h-2 rounded-full ${dotColor}`} />
          ) : (
            <span className="w-2 h-2 rounded-full bg-white/20" />
          )}
          <h4 className="font-body-md text-body-md font-bold text-on-surface group-hover:text-primary transition-colors truncate">
            {name}
          </h4>
        </div>

        {/* Pin Button */}
        {!isLocked && (
          <button
            onClick={handlePinToggle}
            className={`absolute top-4 right-4 p-1.5 rounded hover:bg-white/5 cursor-pointer transition-colors ${
              isPinned ? 'text-accent' : 'text-on-surface-variant opacity-0 group-hover:opacity-100'
            }`}
            title={isPinned ? 'Unpin from Today\'s Focus' : 'Pin to Today\'s Focus'}
          >
            <span className={`material-symbols-outlined text-[16px] ${isPinned ? 'filled-icon' : ''}`}>
              push_pin
            </span>
          </button>
        )}
      </div>

      <div className="flex items-center justify-between mt-1">
        <div className="flex-1 mr-4">
          <div className="flex justify-between text-xs text-on-surface-variant mb-1 font-label-sm">
            <span>{isLocked ? 'Locked' : 'Progress'}</span>
            <span>{hoursCompleted}h / {totalHours}h</span>
          </div>
          <div className="w-full bg-surface-container h-1 rounded-full overflow-hidden">
            {!isLocked && (
              <div 
                className="progress-gradient h-full rounded-full opacity-60 group-hover:opacity-100 transition-opacity" 
                style={{ width: `${percentage}%` }}
              />
            )}
          </div>
        </div>

        {/* Circular Progress Ring or Lock Icon */}
        <div className="w-12 h-12 relative flex-shrink-0">
          {!isLocked ? (
            <>
              <svg className="w-full h-full progress-ring" viewBox="0 0 36 36">
                <circle 
                  className="text-white/5" 
                  cx="18" 
                  cy="18" 
                  r={radius} 
                  fill="transparent" 
                  stroke="currentColor" 
                  strokeWidth="2.5" 
                />
                <circle 
                  className="text-accent" 
                  cx="18" 
                  cy="18" 
                  r={radius} 
                  fill="transparent" 
                  stroke="currentColor" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                  strokeDasharray={`${circumference} ${circumference}`}
                  style={{ strokeDashoffset }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-[10px] font-label-caps text-on-surface-variant">
                {percentage}%
              </div>
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-surface-container rounded-full border border-white/5 text-on-surface-variant">
              <span className="material-symbols-outlined text-[18px]">lock</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Chapters length indicator */}
      <div className="text-[10px] text-on-surface-variant/60 font-mono mt-0.5">
        {chapters.length} Chapters
      </div>
    </div>
  );
}
