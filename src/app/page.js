'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Timeline from '@/components/Timeline';
import TodayFocus from '@/components/TodayFocus';
import SubjectCard from '@/components/SubjectCard';
import QuickStats from '@/components/QuickStats';
import DailyLogModal from '@/components/DailyLogModal';
import Toast from '@/components/Toast';

export default function Dashboard() {
  const [subjects, setSubjects] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success', visible: false });
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const [subsRes, statsRes] = await Promise.all([fetch('/api/subjects'), fetch('/api/stats')]);
      const [subsData, statsData] = await Promise.all([subsRes.json(), statsRes.json()]);
      setSubjects(subsData); 
      setStats(statsData);
    } catch (err) { 
      console.error(err); 
    } finally { 
      setLoading(false); 
    }
  }, []);

  useEffect(() => { 
    fetchData(); 
  }, [fetchData, refreshKey]);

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

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-10 w-48 bg-surface-container rounded-lg" />
        <div className="h-28 bg-surface-container rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 bg-surface-container rounded-xl md:col-span-2" />
          <div className="h-32 bg-surface-container rounded-xl md:col-span-1" />
        </div>
        <div className="space-y-4">
          <div className="h-6 w-32 bg-surface-container rounded" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-28 bg-surface-container rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Get active phase to pass to subject cards for locking
  const activePhase = stats?.activePhase || 1;

  // Show only first 6 subjects on the dashboard, sort by active phase
  const dashboardSubjects = [...subjects]
    .sort((a, b) => a.phase - b.phase)
    .slice(0, 6);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page header with status badge */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h2 className="text-[22px] font-bold text-primary tracking-tight">Project GATE 2027</h2>
          <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded text-xs font-label-caps uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            On track
          </span>
        </div>
      </div>

      {/* Main Timeline Card */}
      <Timeline />

      {/* Bento grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TodayFocus key={refreshKey} />
        </div>
        <div className="lg:col-span-1">
          <QuickStats key={refreshKey + 1} />
        </div>
      </div>

      {/* Core Subjects Section */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-headline-sm text-headline-sm font-semibold text-primary">Core Subjects</h3>
          <Link 
            href="/subjects" 
            className="text-on-surface-variant hover:text-primary text-sm flex items-center gap-1.5 transition-colors group"
          >
            View All 
            <span className="material-symbols-outlined text-sm group-hover:translate-x-0.5 transition-transform">
              arrow_forward
            </span>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
          {dashboardSubjects.map(s => (
            <SubjectCard 
              key={s.slug} 
              subject={s} 
              currentPhase={activePhase}
            />
          ))}
        </div>
      </section>

      {/* Floating Action Button */}
      <button 
        onClick={() => setModalOpen(true)} 
        className="fixed bottom-8 right-8 w-14 h-14 bg-primary text-background rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform z-30 cursor-pointer glow-active"
        aria-label="Log study session"
        id="fab-log"
      >
        <span className="material-symbols-outlined text-xl font-bold">add</span>
      </button>

      {/* Modals & Toast */}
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
