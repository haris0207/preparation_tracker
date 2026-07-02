'use client';
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import DailyLogModal from '@/components/DailyLogModal';
import Toast from '@/components/Toast';

export default function SubjectDetailPage({ params }) {
  const { slug } = use(params);
  const router = useRouter();
  const [subject, setSubject] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingHours, setEditingHours] = useState(false);
  const [newTotalHours, setNewTotalHours] = useState(0);
  const [toast, setToast] = useState({ message: '', type: 'success', visible: false });
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchData = async () => {
    try {
      const [subsRes, logsRes] = await Promise.all([
        fetch('/api/subjects'),
        fetch(`/api/logs?subjectSlug=${slug}`),
      ]);
      const [subjects, logsData] = await Promise.all([subsRes.json(), logsRes.json()]);
      const sub = subjects.find(s => s.slug === slug);
      if (sub) {
        setSubject(sub);
        setNewTotalHours(sub.totalHours);
      }
      setLogs(logsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [slug, refreshKey]);

  // Listen for global custom event to trigger log modal from sidebar
  useEffect(() => {
    const handleOpenModal = () => setModalOpen(true);
    window.addEventListener('open-log-modal', handleOpenModal);
    return () => window.removeEventListener('open-log-modal', handleOpenModal);
  }, []);

  const handleUpdateHours = async () => {
    try {
      const res = await fetch('/api/subjects', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, updates: { totalHours: Number(newTotalHours) } }),
      });
      if (res.ok) {
        setEditingHours(false);
        setToast({ message: 'Subject hours updated', type: 'success', visible: true });
        setRefreshKey(k => k + 1);
      }
    } catch {
      setToast({ message: 'Failed to update hours', type: 'error', visible: true });
    }
  };

  const handleDeleteLog = async (logId) => {
    try {
      const res = await fetch('/api/logs', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: logId }),
      });
      if (res.ok) {
        setDeleteConfirm(null);
        setToast({ message: 'Session log deleted', type: 'info', visible: true });
        setRefreshKey(k => k + 1);
      }
    } catch {
      setToast({ message: 'Failed to delete session log', type: 'error', visible: true });
    }
  };

  const handleLogSave = () => {
    setToast({ message: 'Session logged successfully', type: 'success', visible: true });
    setRefreshKey(k => k + 1);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-24 bg-surface-container rounded" />
        <div className="h-44 bg-surface-container rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-96 bg-surface-container rounded-xl md:col-span-2" />
          <div className="h-64 bg-surface-container rounded-xl md:col-span-1" />
        </div>
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h3 className="text-lg font-bold text-on-surface mb-4">Subject not found</h3>
        <button className="px-4 py-2 bg-primary text-background font-bold rounded-lg" onClick={() => router.push('/')}>
          Go to Dashboard
        </button>
      </div>
    );
  }

  const hoursCompleted = subject.hoursCompleted || 0;
  const chapters = subject.chapters || [];
  const completedChaptersCount = chapters.filter(ch => (ch.percentage || 0) >= 100).length;
  const pct = subject.percentage || 0;

  // Header progress circle parameters (96px, radius 46)
  const radius = 46;
  const circ = 2 * Math.PI * radius; // 289.026
  const strokeOffset = circ - (pct / 100) * circ;

  let dotColor = 'bg-green-500';
  let diffLabel = 'Easy Difficulty';
  if (subject.difficulty === 'medium') {
    dotColor = 'bg-amber-500';
    diffLabel = 'Medium Difficulty';
  } else if (subject.difficulty === 'heavy') {
    dotColor = 'bg-rose-500';
    diffLabel = 'High Difficulty';
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Action Row */}
      <div className="w-full flex items-center justify-between mb-4">
        <button 
          onClick={() => router.back()} 
          className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors py-2 px-4 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10 font-body-md text-body-md cursor-pointer"
        >
          <span className="material-symbols-outlined">arrow_back</span>
          Back
        </button>
      </div>

      {/* Header Card (Bento Grid Style) */}
      <div className="level-1-card w-full p-8 mb-6 relative overflow-hidden flex flex-col md:flex-row items-center gap-8 focus-glow">
        {/* Subtle background mesh */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
        
        {/* Left: Progress Ring */}
        <div className="relative w-[96px] h-[96px] flex-shrink-0">
          <svg className="w-full h-full progress-ring glow-filter" viewBox="0 0 100 100">
            <circle 
              cx="50" 
              cy="50" 
              fill="transparent" 
              r={radius} 
              stroke="rgba(255, 255, 255, 0.05)" 
              strokeWidth="4" 
            />
            <circle 
              className="gradient-stroke" 
              cx="50" 
              cy="50" 
              fill="transparent" 
              r={radius} 
              stroke="url(#progressGradient)" 
              strokeWidth="4" 
              strokeLinecap="round" 
              strokeDasharray={circ}
              strokeDashoffset={strokeOffset}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="font-headline-sm text-headline-sm text-primary font-bold">{pct}%</span>
          </div>
        </div>

        {/* Right: Content */}
        <div className="flex-1 flex flex-col items-start gap-4 z-10 w-full">
          <div className="flex flex-col gap-1 w-full">
            <h1 className="font-headline-md text-headline-md font-bold text-primary tracking-tight" style={{ fontSize: '22px' }}>
              {subject.name}
            </h1>
            <div className="flex items-center gap-4 flex-wrap mt-2 font-mono text-xs text-on-surface-variant">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${dotColor}`} />
                <span className="uppercase tracking-wider">{diffLabel}</span>
              </div>
              <span className="text-white/20">•</span>
              <span>Phase {subject.phase}</span>
              <span className="text-white/20">•</span>
              <span>{completedChaptersCount}/{chapters.length} Chapters Done</span>
            </div>
          </div>
          <div className="w-full h-[1px] bg-white/10 my-1"></div>
          
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-on-surface-variant" style={{ fontSize: '18px' }}>timer</span>
              <span className="font-label-caps text-label-caps text-primary tracking-widest font-mono">
                {hoursCompleted}H / {subject.totalHours}H
              </span>
            </div>

            {editingHours ? (
              <div className="flex items-center gap-2">
                <input 
                  type="number" 
                  className="bg-[#0c0c0e] border border-white/20 rounded px-2 py-1 text-xs text-on-surface w-16 focus:outline-none" 
                  value={newTotalHours} 
                  onChange={e => setNewTotalHours(e.target.value)} 
                />
                <button onClick={handleUpdateHours} className="p-1 text-green-400 hover:text-green-300">
                  <span className="material-symbols-outlined text-[18px]">check</span>
                </button>
                <button onClick={() => setEditingHours(false)} className="p-1 text-rose-400 hover:text-rose-300">
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setEditingHours(true)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-on-surface-variant hover:text-primary"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>edit</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
        
        {/* Chapters List (Left Column, span 2) */}
        <div className="md:col-span-2 flex flex-col gap-4">
          <h2 className="font-headline-sm text-headline-sm text-primary font-semibold mb-2">Chapters</h2>
          <div className="space-y-3 stagger-children">
            {chapters.map(ch => {
              const completed = ch.completedHours || 0;
              const allocated = ch.allocatedHours || 1;
              const chPct = ch.percentage || 0;
              const isDone = chPct >= 100;

              return (
                <div 
                  key={ch.id} 
                  className={`level-1-card p-4 flex flex-col gap-3 group hover:border-white/20 transition-colors relative overflow-hidden ${
                    isDone ? 'opacity-50' : 'border-l-2 border-l-accent'
                  }`}
                >
                  <div className="flex items-center justify-between w-full z-10">
                    <div className="flex items-center gap-4">
                      {isDone ? (
                        <span className="w-5 h-5 rounded bg-green-500 flex items-center justify-center text-background text-[11px] font-bold">✓</span>
                      ) : (
                        <span className="w-5 h-5 rounded border border-white/20 bg-background" />
                      )}
                      <span className={`font-body-md text-body-md text-primary font-medium ${isDone ? 'line-through opacity-70' : ''}`}>
                        {ch.name}
                      </span>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">
                      {completed}h / {allocated}h
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-[3px] bg-white/5 rounded-full overflow-hidden z-10">
                    <div 
                      className={`h-full ${isDone ? 'bg-green-400' : 'bg-accent'} transition-all duration-500`}
                      style={{ width: `${chPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Study Log (Right Column) */}
        <div className="md:col-span-1 flex flex-col gap-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-headline-sm text-headline-sm text-primary font-semibold">Study Log</h2>
            <button 
              onClick={() => setModalOpen(true)}
              className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:bg-gray-200 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.3)] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
            </button>
          </div>

          {logs.length === 0 ? (
            <div className="level-1-card flex flex-col items-center justify-center p-8 h-[250px] border-dashed border-white/20 text-center">
              <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-on-surface-variant text-3xl">book</span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant">No sessions yet</p>
              <p className="font-label-sm text-label-sm text-on-surface-variant mt-2 opacity-50">Log time to track progress</p>
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map(log => {
                const chapterNames = (log.chapterIds || []).map(chId => {
                  const ch = chapters.find(c => c.id === chId);
                  return ch?.name || null;
                }).filter(Boolean);

                return (
                  <div key={log.id} className="level-1-card p-4 space-y-3 hover:border-white/20 transition-all group relative">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-label-caps text-label-caps text-primary text-xs font-mono">{log.hoursLogged}h logged</span>
                          <span className="text-[10px] text-on-surface-variant font-mono">{log.date}</span>
                        </div>
                        {chapterNames.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {chapterNames.map((name, i) => (
                              <span key={i} className="text-[9px] font-mono px-2 py-0.5 bg-white/5 border border-white/10 text-on-surface-variant rounded">
                                {name}
                              </span>
                            ))}
                          </div>
                        )}
                        {log.weakAreas?.length > 0 && (
                          <p className="text-xs text-amber-400 font-mono pt-1">
                            Weak: {log.weakAreas.join(', ')}
                          </p>
                        )}
                        {log.notes && (
                          <p className="text-xs text-on-surface-variant italic pt-1">
                            &ldquo;{log.notes}&rdquo;
                          </p>
                        )}
                      </div>
                      
                      <div className="shrink-0">
                        {deleteConfirm === log.id ? (
                          <div className="flex flex-col gap-1 z-10 relative">
                            <button 
                              onClick={() => handleDeleteLog(log.id)}
                              className="text-[10px] bg-rose-500/20 text-rose-400 px-2 py-1 rounded border border-rose-500/30 hover:bg-rose-500/30"
                            >
                              Confirm
                            </button>
                            <button 
                              onClick={() => setDeleteConfirm(null)}
                              className="text-[10px] bg-white/5 text-on-surface-variant px-2 py-1 rounded border border-white/10 hover:bg-white/10"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => setDeleteConfirm(log.id)}
                            className="text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-rose-400 transition-opacity p-1.5 rounded hover:bg-rose-500/10 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-sm">delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* SVG gradients for circles */}
      <svg height="0" width="0" className="absolute">
        <defs>
          <linearGradient id="progressGradient" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
      </svg>

      {/* DailyLogModal */}
      <DailyLogModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        onSave={handleLogSave} 
        subjects={[subject]} 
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
