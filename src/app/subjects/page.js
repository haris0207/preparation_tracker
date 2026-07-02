'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DailyLogModal from '@/components/DailyLogModal';
import Toast from '@/components/Toast';

export default function SubjectsPage() {
  const router = useRouter();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('phase');
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success', visible: false });
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetch('/api/subjects')
      .then(r => r.json())
      .then(data => {
        setSubjects(data); 
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [refreshKey]);

  // Listen for global custom event to trigger log modal from sidebar
  useEffect(() => {
    const handleOpenModal = () => setModalOpen(true);
    window.addEventListener('open-log-modal', handleOpenModal);
    return () => window.removeEventListener('open-log-modal', handleOpenModal);
  }, []);

  // Listen for pin-toggle refresh event
  useEffect(() => {
    const handleRefresh = () => setRefreshKey(k => k + 1);
    window.addEventListener('refresh-data', handleRefresh);
    return () => window.removeEventListener('refresh-data', handleRefresh);
  }, []);

  const handleLogSave = () => {
    setToast({ message: 'Session logged successfully', type: 'success', visible: true });
    setRefreshKey(k => k + 1);
  };

  const handlePinToggle = async (e, s) => {
    e.stopPropagation();
    try {
      const res = await fetch('/api/subjects', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: s.slug, updates: { isPinned: !s.isPinned } }),
      });
      if (res.ok) {
        window.dispatchEvent(new CustomEvent('refresh-data'));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = subjects
    .filter(s => s.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'progress') return (b.percentage || 0) - (a.percentage || 0);
      return a.phase - b.phase;
    });

  const totalHours = subjects.reduce((s, sub) => s + sub.totalHours, 0);
  const totalLogged = subjects.reduce((s, sub) => s + (sub.hoursCompleted || 0), 0);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-40 bg-surface-container rounded" />
        <div className="h-6 w-32 bg-surface-container rounded" />
        <div className="h-10 w-full bg-surface-container rounded-lg" />
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-16 bg-surface-container rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Section */}
      <div>
        <h2 className="text-[22px] font-semibold text-primary mb-1">Subjects</h2>
        <p className="font-body-md text-body-md text-on-surface-variant font-mono">
          {subjects.length} subjects · {totalLogged}h / {totalHours}h total
        </p>
      </div>

      {/* Controls (Search/Sort) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">
            search
          </span>
          <input 
            className="w-full bg-surface border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm text-on-surface placeholder-on-surface-variant focus:border-white transition-colors focus:outline-none" 
            placeholder="Search subjects..." 
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Sort Toggles */}
        <div className="flex bg-surface-container-low rounded-lg p-1 border border-white/5 w-full sm:w-auto">
          {['phase', 'name', 'progress'].map(type => (
            <button 
              key={type}
              onClick={() => setSortBy(type)}
              className={`flex-1 sm:flex-none px-4 py-1.5 text-xs font-semibold rounded-md transition-all capitalize cursor-pointer ${
                sortBy === type 
                  ? 'text-primary bg-white/10 shadow-sm' 
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Subject List */}
      <div className="space-y-4 stagger-children">
        {filtered.map(s => {
          const completed = s.hoursCompleted || 0;
          const total = s.totalHours || 1;
          const pct = s.percentage || 0;
          
          let dotColor = 'bg-green-500';
          if (s.difficulty === 'medium') dotColor = 'bg-amber-500';
          if (s.difficulty === 'heavy') dotColor = 'bg-rose-500';

          // Circular progress dimensions
          const radius = 18;
          const circ = 2 * Math.PI * radius; // 113.097
          const strokeOffset = circ - (pct / 100) * circ;

          return (
            <div 
              key={s.slug} 
              onClick={() => router.push(`/subject/${s.slug}`)}
              className="glass-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 cursor-pointer relative overflow-hidden group"
            >
              <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-accent transition-colors hidden group-hover:block" />
              
              {/* Circular Progress Ring */}
              <div className="relative w-10 h-10 shrink-0">
                <svg className="w-10 h-10 progress-ring">
                  <circle 
                    className="text-white/5" 
                    cx="20" 
                    cy="20" 
                    r={radius} 
                    fill="transparent" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                  />
                  <circle 
                    className="text-primary" 
                    cx="20" 
                    cy="20" 
                    r={radius} 
                    fill="transparent" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={strokeOffset}
                    style={{ stroke: 'url(#grad1)' }}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-label-caps text-[10px] text-on-surface-variant group-hover:text-primary transition-colors">
                  {pct}%
                </span>
              </div>

              {/* Subject Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-[14px] font-medium text-primary truncate pr-8">{s.name}</h3>
                  <div className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                </div>
                <div className="flex items-center gap-3 text-xs text-on-surface-variant font-mono">
                  <span className="px-2 py-0.5 bg-white/5 rounded text-[10px] tracking-wide uppercase">
                    PHASE {s.phase}
                  </span>
                  <span>·</span>
                  <span>{s.chapters?.length || 0} Chapters</span>
                </div>
              </div>

              {/* Pin Focus Toggle Button inside list item */}
              <button
                onClick={(e) => handlePinToggle(e, s)}
                className={`p-1.5 rounded hover:bg-white/5 cursor-pointer mr-2 transition-colors ${
                  s.isPinned ? 'text-accent' : 'text-on-surface-variant opacity-0 group-hover:opacity-100'
                }`}
                title={s.isPinned ? 'Unpin from Today\'s Focus' : 'Pin to Today\'s Focus'}
              >
                <span className={`material-symbols-outlined text-[16px] ${s.isPinned ? 'filled-icon' : ''}`}>
                  push_pin
                </span>
              </button>

              {/* Stats & Linear Progress */}
              <div className="flex items-center gap-6 mt-4 sm:mt-0 ml-14 sm:ml-0">
                <div className="text-right font-mono">
                  <p className="text-sm font-medium text-primary">{completed} / {total}h</p>
                </div>
                <div className="w-20 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full progress-gradient transition-all duration-500" 
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* SVG definitions for colors */}
      <svg height="0" width="0" className="absolute">
        <defs>
          <linearGradient id="grad1" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" style={{ stopColor: '#6366f1', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#a855f7', stopOpacity: 1 }} />
          </linearGradient>
        </defs>
      </svg>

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
