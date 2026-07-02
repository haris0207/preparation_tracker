'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Dashboard', icon: 'dashboard' },
  { href: '/subjects', label: 'Subjects', icon: 'menu_book' },
  { href: '/parking-lot', label: 'Parking Lot', icon: 'book' },
  { href: '/weekly', label: 'Weekly', icon: 'event_repeat' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [overallProgress, setOverallProgress] = useState(0);

  useEffect(() => {
    fetch('/api/stats')
      .then(r => r.json())
      .then(d => setOverallProgress(d.overallProgress || 0))
      .catch(() => {});
  }, [pathname]);

  const handleLogClick = () => {
    setMobileOpen(false);
    window.dispatchEvent(new CustomEvent('open-log-modal'));
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        onClick={() => setMobileOpen(!mobileOpen)} 
        className="md:hidden fixed top-3 left-3 z-50 p-2 rounded-lg bg-surface-container border border-white/10 text-on-surface hover:text-primary hover:bg-white/5 active:scale-95 transition-all"
        aria-label="Toggle menu"
      >
        <span className="material-symbols-outlined">{mobileOpen ? 'close' : 'menu'}</span>
      </button>

      {/* Backdrop */}
      {mobileOpen && (
        <div 
          onClick={() => setMobileOpen(false)} 
          className="md:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm transition-opacity" 
        />
      )}

      {/* Sidebar Container */}
      <nav className={`fixed h-full w-[220px] left-0 top-0 border-r border-white/10 bg-surface-container-low flex flex-col py-6 z-40 transition-transform duration-300 md:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Header */}
        <div className="px-6 mb-8 flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-surface-variant flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-sm">target</span>
          </div>
          <div>
            <h1 className="font-headline-sm text-headline-sm font-bold text-on-surface">GATE 2027</h1>
            <p className="font-label-sm text-label-sm text-on-surface-variant">Mission Control</p>
          </div>
        </div>

        {/* Navigation Link Stack */}
        <div className="flex-1 px-4 space-y-1">
          {navItems.map(item => {
            const isActive = item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 py-3 px-4 transition-all rounded-lg ${
                  isActive 
                    ? 'bg-white/10 text-on-surface font-bold border-l-2 border-primary glow-active' 
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-white/5'
                }`}
              >
                <span className={`material-symbols-outlined ${isActive ? 'filled-icon' : ''}`}>
                  {item.icon}
                </span>
                <span className="font-body-md text-body-md">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Log Session Action Button */}
        <div className="px-4 mb-6">
          <button 
            onClick={handleLogClick}
            className="w-full bg-primary text-background font-body-md font-bold py-3 rounded-lg hover:bg-white/90 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.2)]"
          >
            <span className="material-symbols-outlined">add</span>
            Log Session
          </button>
        </div>

        {/* Footer Info / Settings links */}
        <div className="px-4 border-t border-white/10 pt-4 space-y-4">
          {/* Progress Section */}
          <div className="px-2 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-label-sm text-label-sm text-on-surface-variant">Progress</span>
              <span className="font-label-caps text-label-caps text-primary font-semibold">{overallProgress}%</span>
            </div>
            <div className="w-full bg-surface-container h-1 rounded-full overflow-hidden">
              <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${overallProgress}%` }} />
            </div>
          </div>

          <div className="space-y-1">
            <Link 
              href="#"
              className="flex items-center gap-3 text-on-surface-variant hover:text-on-surface py-2 px-4 transition-all hover:bg-white/5 rounded-lg group"
            >
              <span className="material-symbols-outlined text-[18px] group-hover:scale-115 transition-transform">settings</span>
              <span className="font-label-sm text-label-sm">Settings</span>
            </Link>
            <Link 
              href="#"
              className="flex items-center gap-3 text-on-surface-variant hover:text-on-surface py-2 px-4 transition-all hover:bg-white/5 rounded-lg group"
            >
              <span className="material-symbols-outlined text-[18px] group-hover:scale-115 transition-transform">logout</span>
              <span className="font-label-sm text-label-sm">Log Out</span>
            </Link>
          </div>
        </div>
      </nav>
    </>
  );
}
