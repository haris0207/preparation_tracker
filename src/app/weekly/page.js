'use client';
import { useState, useEffect } from 'react';
import DailyLogModal from '@/components/DailyLogModal';
import Toast from '@/components/Toast';

export default function WeeklyPage() {
  const [subjects, setSubjects] = useState([]);
  const [logs, setLogs] = useState([]);
  const [parkingItems, setParkingItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [weekOffset, setWeekOffset] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success', visible: false });
  const [refreshKey, setRefreshKey] = useState(0);

  const getWeekRange = (offset = 0) => {
    const now = new Date();
    now.setDate(now.getDate() + offset * 7);
    const day = now.getDay();
    const mon = new Date(now); 
    mon.setDate(now.getDate() - ((day + 6) % 7)); 
    mon.setHours(0, 0, 0, 0);
    const sun = new Date(mon); 
    sun.setDate(sun.getDate() + 6);
    return {
      start: mon.toISOString().split('T')[0],
      end: sun.toISOString().split('T')[0],
      startDisplay: mon.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      endDisplay: sun.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };
  };

  const week = getWeekRange(weekOffset);

  useEffect(() => {
    Promise.all([
      fetch('/api/subjects').then(r => r.json()),
      fetch(`/api/logs?startDate=${week.start}&endDate=${week.end}`).then(r => r.json()),
      fetch('/api/parking-lot').then(r => r.json()),
    ]).then(([subs, l, p]) => { 
      setSubjects(subs); 
      setLogs(l); 
      setParkingItems(p); 
      setLoading(false); 
    }).catch(() => setLoading(false));
  }, [weekOffset, refreshKey]);

  // Listen for global custom event to trigger log modal from sidebar
  useEffect(() => {
    const handleOpenModal = () => setModalOpen(true);
    window.addEventListener('open-log-modal', handleOpenModal);
    return () => window.removeEventListener('open-log-modal', handleOpenModal);
  }, []);

  const handleLogSave = () => {
    setToast({ message: 'Session logged successfully', type: 'success', visible: true });
    setRefreshKey(k => k + 1);
  };

  const weeklyHours = Math.round(logs.reduce((s, l) => s + (l.hoursLogged || 0), 0) * 10) / 10;
  const perSubject = {};
  logs.forEach(l => { 
    perSubject[l.subjectSlug] = (perSubject[l.subjectSlug] || 0) + (l.hoursLogged || 0); 
  });

  const weakTopics = [];
  logs.forEach(l => {
    l.weakAreas?.forEach(w => {
      const sub = subjects.find(s => s.slug === l.subjectSlug);
      weakTopics.push({ topic: w, subject: sub?.name || l.subjectSlug });
    });
  });

  const unexplored = parkingItems.filter(p => p.status === 'unexplored');
  const pick = unexplored.length > 0 ? unexplored[Math.floor(Math.random() * unexplored.length)] : null;
  const targetWeekly = 48; // ~8h × 6 study days

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 w-48 bg-surface-container rounded-lg" />
        <div className="h-14 w-full bg-surface-container rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-surface-container rounded-xl" />
          <div className="lg:col-span-1 h-64 bg-surface-container rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center border border-white/10">
            <span className="material-symbols-outlined text-primary text-2xl">calendar_month</span>
          </div>
          <div>
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">Weekly Review</h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1">Performance &amp; Analytics</p>
          </div>
        </div>
        
        {/* Week Nav switcher */}
        <div className="glass-card rounded-xl p-1 flex items-center gap-2">
          <button 
            onClick={() => setWeekOffset(w => w - 1)} 
            className="p-2 text-on-surface-variant hover:text-primary transition-colors rounded-lg hover:bg-white/5 cursor-pointer"
          >
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
          <div className="px-4 py-2 flex flex-col items-center justify-center font-mono">
            <span className="text-[11px] font-bold text-primary tracking-widest uppercase">
              {week.startDisplay} — {week.endDisplay}
            </span>
            <span className="text-[10px] text-on-surface-variant font-sans mt-0.5">
              {weekOffset === 0 ? 'This Week' : weekOffset === -1 ? 'Last Week' : `${Math.abs(weekOffset)}w ${weekOffset < 0 ? 'ago' : 'ahead'}`}
            </span>
          </div>
          <button 
            onClick={() => setWeekOffset(w => w + 1)} 
            disabled={weekOffset >= 0}
            className="p-2 text-on-surface-variant hover:text-primary transition-colors rounded-lg hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Hours card (Spans 2 cols) */}
        <div className="glass-card rounded-xl p-6 lg:col-span-2 relative overflow-hidden group">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-accent/5 rounded-full blur-[80px] pointer-events-none" />
          
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-2 font-semibold">
                <span className="material-symbols-outlined text-accent text-[18px]">schedule</span>
                Time Investment
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Total study hours vs {targetWeekly}h target</p>
            </div>
          </div>

          <div className="flex items-end gap-4 mb-6">
            <span className="text-[72px] leading-none font-bold text-primary tracking-tighter font-mono">{weeklyHours}</span>
            <span className="font-headline-md text-headline-md text-on-surface-variant mb-2">/ {targetWeekly}h</span>
          </div>

          {/* Progress track */}
          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden mb-8">
            <div 
              className="h-full progress-gradient transition-all duration-1000" 
              style={{ width: `${Math.min(100, (weeklyHours / targetWeekly) * 100)}%` }}
            />
          </div>

          {/* Subject Breakdown list */}
          <div className="space-y-4">
            <h4 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-xs mb-2">
              Subject Breakdown
            </h4>
            
            {Object.keys(perSubject).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(perSubject).sort((a, b) => b[1] - a[1]).map(([slug, hrs]) => {
                  const sub = subjects.find(s => s.slug === slug);
                  const pctOfTotal = weeklyHours > 0 ? (hrs / weeklyHours) * 100 : 0;
                  return (
                    <div key={slug} className="flex items-center gap-4">
                      <div className="w-32 font-label-sm text-label-sm text-on-surface truncate">
                        {sub?.name || slug}
                      </div>
                      <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-accent transition-all duration-500" 
                          style={{ width: `${pctOfTotal}%` }}
                        />
                      </div>
                      <div className="w-12 text-right font-label-caps text-label-caps text-on-surface-variant font-mono text-xs">
                        {hrs}h
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-on-surface-variant text-sm italic">No study sessions logged for this week.</p>
            )}
          </div>
        </div>

        {/* Sidebar container (Spans 1 col) */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Weak Areas Card */}
          <div className="bg-[#1c1c1f] rounded-xl p-6 border border-amber-500/30 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-amber-500" />
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-amber-500">warning</span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Weak Areas</h3>
            </div>
            
            {weakTopics.length > 0 ? (
              <>
                <p className="font-body-md text-body-md text-on-surface-variant mb-4">
                  Concepts flagged for review from study sessions logged this week:
                </p>
                <div className="flex flex-wrap gap-2">
                  {weakTopics.map((wt, i) => (
                    <span 
                      key={i} 
                      className="px-3 py-1 bg-amber-500/10 text-amber-500 font-label-sm text-label-sm rounded border border-amber-500/20 text-xs font-mono"
                    >
                      {wt.topic} <span className="opacity-50 text-[10px]">({wt.subject})</span>
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <p className="font-body-md text-body-md text-on-surface-variant">
                Nice work! No weak topics flagged this week. Keep up the high quality blocks.
              </p>
            )}
          </div>

          {/* Sunday Pick Card */}
          <div className="glass-card rounded-xl p-6 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 text-white/5 pointer-events-none">
              <span className="material-symbols-outlined text-[120px]">auto_awesome</span>
            </div>
            
            <div className="flex items-center gap-2 mb-4 relative z-10">
              <span className="material-symbols-outlined text-accent">auto_awesome</span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Sunday Pick</h3>
            </div>

            <div className="bg-[#0c0c0e] p-4 rounded-lg border border-white/5 relative z-10">
              {pick ? (
                <>
                  <p className="font-body-md text-body-md text-on-surface italic text-on-surface-variant font-medium">
                    &ldquo;{pick.question}&rdquo;
                  </p>
                  <div className="mt-4 flex justify-between items-center">
                    <span className="font-label-caps text-label-caps text-on-surface-variant text-[10px] uppercase font-mono">
                      FROM PARKING LOT
                    </span>
                    <button 
                      onClick={() => router.push('/parking-lot')}
                      className="text-accent hover:text-primary transition-colors text-xs font-semibold cursor-pointer"
                    >
                      Review Now
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-on-surface-variant text-xs italic">
                  No open items in your Parking Lot. Add curiosity items during study sessions to see them recommended here on Sundays!
                </p>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* DailyLogModal */}
      <DailyLogModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        onSave={handleLogSave} 
        subjects={subjects} 
      />

      <Toast 
        message={toast.message} 
        type={toast.type} 
        isVisible={toast.visible} 
        onDismiss={() => setToast(t => ({ ...t, visible: false }))} 
      />
    </div>
  );
}
