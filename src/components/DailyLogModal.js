'use client';
import { useState, useEffect } from 'react';

export default function DailyLogModal({ isOpen, onClose, onSave, subjects = [] }) {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedChapters, setSelectedChapters] = useState([]);
  const [hours, setHours] = useState(1);
  const [weakAreas, setWeakAreas] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDate(today);
      setSelectedSubject('');
      setSelectedChapters([]);
      setHours(1);
      setWeakAreas('');
      setNotes('');
    }
  }, [isOpen, today]);

  useEffect(() => {
    const handleEsc = (e) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    setSelectedChapters([]);
  }, [selectedSubject]);

  const currentSubject = subjects.find(s => s.slug === selectedSubject);
  const chapters = currentSubject?.chapters || [];

  const toggleChapter = (chId) => {
    setSelectedChapters(prev =>
      prev.includes(chId) ? prev.filter(id => id !== chId) : [...prev, chId]
    );
  };

  const handleSave = async () => {
    if (!selectedSubject || hours <= 0 || selectedChapters.length === 0) return;
    setSaving(true);
    try {
      const res = await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectSlug: selectedSubject,
          hoursLogged: hours,
          chapterIds: selectedChapters,
          topicsCovered: selectedChapters.map(chId => {
            const ch = chapters.find(c => c.id === chId);
            return ch?.name || chId;
          }),
          weakAreas: weakAreas ? weakAreas.split(',').map(t => t.trim()).filter(Boolean) : [],
          notes,
          date,
        }),
      });
      if (res.ok) {
        onSave && onSave();
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const canSave = selectedSubject && hours > 0 && selectedChapters.length > 0;

  return (
    <>
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm transition-opacity duration-300" 
        onClick={onClose} 
      />

      {/* Slide-out side panel */}
      <aside className="fixed top-0 right-0 h-full w-full max-w-[400px] bg-[#0c0c0e] z-50 shadow-2xl border-l border-white/10 flex flex-col transform transition-transform duration-300 translate-x-0">
        
        {/* Header */}
        <header className="flex justify-between items-center p-6 border-b border-white/10 shrink-0">
          <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Log study session</h2>
          <button 
            onClick={onClose} 
            className="text-on-surface-variant hover:text-primary transition-colors p-1 rounded hover:bg-white/5"
            aria-label="Close panel"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Date Picker */}
          <div className="space-y-2">
            <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Date</label>
            <input 
              type="date" 
              className="w-full px-4 py-3 bg-[#0c0c0e] border border-white/10 text-on-surface rounded-lg focus:outline-none focus:border-primary transition-colors text-sm" 
              value={date} 
              onChange={e => setDate(e.target.value)} 
            />
          </div>

          {/* Subject Pills Selection */}
          <div className="space-y-2">
            <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Subject</label>
            <div className="flex flex-wrap gap-2">
              {subjects.map(s => {
                const isSelected = selectedSubject === s.slug;
                let dotColor = 'bg-green-500';
                if (s.difficulty === 'medium') dotColor = 'bg-amber-500';
                if (s.difficulty === 'heavy') dotColor = 'bg-rose-500';

                return (
                  <button 
                    key={s.slug} 
                    type="button" 
                    onClick={() => setSelectedSubject(s.slug)} 
                    className={`px-4 py-2 rounded-full border text-xs font-medium flex items-center gap-2 cursor-pointer transition-all ${
                      isSelected 
                        ? 'border-primary bg-white/5 text-primary' 
                        : 'border-white/10 text-on-surface-variant hover:border-white/30'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                    {s.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chapters Checklist */}
          {currentSubject && chapters.length > 0 && (
            <div className="space-y-2">
              <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Chapters</label>
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {chapters.map(ch => {
                  const isChecked = selectedChapters.includes(ch.id);
                  const completed = ch.completedHours || 0;
                  const allocated = ch.allocatedHours || 1;
                  const pct = Math.min(100, Math.round((completed / allocated) * 100));
                  const isDone = pct >= 100;

                  // Mini Circular Progress parameters
                  const radius = 10;
                  const circ = 2 * Math.PI * radius; // 62.8
                  const strokeOffset = circ - (pct / 100) * circ;

                  return (
                    <label 
                      key={ch.id} 
                      className={`flex items-center gap-4 p-3 rounded-lg border border-white/5 bg-[#121214]/50 hover:bg-[#121214] transition-colors cursor-pointer group ${
                        isDone ? 'opacity-40' : ''
                      }`}
                    >
                      <input 
                        type="checkbox" 
                        checked={isChecked}
                        onChange={() => toggleChapter(ch.id)}
                        className="custom-checkbox"
                      />
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm text-on-surface font-medium truncate ${isDone ? 'line-through' : ''}`}>
                          {ch.name}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="font-label-sm text-label-sm text-on-surface-variant text-xs font-mono">
                          {completed}/{allocated}h
                        </span>
                        
                        {/* Circular progress SVG */}
                        <svg className="transform -rotate-90" height="24" width="24" viewBox="0 0 24 24">
                          <circle 
                            cx="12" 
                            cy="12" 
                            r={radius} 
                            fill="none" 
                            stroke="rgba(255, 255, 255, 0.05)" 
                            strokeWidth="2" 
                          />
                          {pct > 0 && (
                            <circle 
                              cx="12" 
                              cy="12" 
                              r={radius} 
                              fill="none" 
                              stroke={isDone ? '#4ade80' : '#6366f1'} 
                              strokeWidth="2" 
                              strokeLinecap="round"
                              strokeDasharray={circ}
                              strokeDashoffset={strokeOffset}
                            />
                          )}
                        </svg>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Duration Stepper */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-xs">Duration</label>
              <div className="flex items-center gap-3 border border-white/10 rounded-lg p-1 bg-[#121214]">
                <button 
                  type="button" 
                  onClick={() => setHours(Math.max(0.5, hours - 0.5))} 
                  className="p-1 text-on-surface-variant hover:text-primary hover:bg-white/5 rounded transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">remove</span>
                </button>
                <span className="font-headline-sm text-headline-sm font-semibold w-12 text-center text-primary font-mono text-sm">
                  {hours}h
                </span>
                <button 
                  type="button" 
                  onClick={() => setHours(Math.min(8, hours + 0.5))} 
                  className="p-1 text-on-surface-variant hover:text-primary hover:bg-white/5 rounded transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">add</span>
                </button>
              </div>
            </div>
            
            {/* Quick Picker */}
            <div className="grid grid-cols-4 gap-2">
              {[0.5, 1, 1.5, 2].map(h => (
                <button 
                  key={h} 
                  type="button" 
                  onClick={() => setHours(h)} 
                  className={`py-2 border rounded text-xs font-semibold cursor-pointer transition-colors ${
                    hours === h 
                      ? 'border-primary bg-white/5 text-primary' 
                      : 'border-white/10 text-on-surface-variant hover:border-white/30'
                  }`}
                >
                  {h}h
                </button>
              ))}
            </div>
          </div>

          {/* Weak areas (optional) */}
          <div className="space-y-2">
            <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-xs">
              Weak areas <span className="text-[10px] text-on-surface-variant opacity-50">(optional)</span>
            </label>
            <input 
              type="text" 
              placeholder="e.g. Pointer arithmetic" 
              className="w-full px-4 py-3 bg-[#0c0c0e] border border-white/10 text-on-surface rounded-lg focus:outline-none focus:border-primary transition-colors text-sm" 
              value={weakAreas} 
              onChange={e => setWeakAreas(e.target.value)} 
            />
          </div>

          {/* Notes (optional) */}
          <div className="space-y-2">
            <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-xs">
              Notes <span className="text-[10px] text-on-surface-variant opacity-50">(optional)</span>
            </label>
            <textarea 
              placeholder="E.g., Reviewing formulas, doing practice questions..." 
              rows={3} 
              className="w-full px-4 py-3 bg-[#0c0c0e] border border-white/10 text-on-surface rounded-lg focus:outline-none focus:border-primary transition-colors text-sm resize-none" 
              value={notes} 
              onChange={e => setNotes(e.target.value)} 
            />
          </div>

        </div>

        {/* Footer log action button */}
        <footer className="p-6 border-t border-white/10 bg-[#121214] shrink-0">
          <button 
            onClick={handleSave} 
            disabled={!canSave || saving} 
            className="w-full py-4 bg-primary text-background font-headline-sm font-bold rounded-lg hover:bg-opacity-90 active:scale-98 transition-all cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.2)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {saving ? 'Logging...' : `Log ${hours}h`}
          </button>
        </footer>

      </aside>
    </>
  );
}
