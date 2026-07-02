'use client';
import { useEffect, useState } from 'react';

export default function Toast({ message, type = 'success', isVisible, onDismiss }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        setTimeout(() => onDismiss && onDismiss(), 200);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onDismiss]);

  if (!isVisible && !show) return null;

  let indicatorColor = 'text-green-400';
  let icon = 'check_circle';
  if (type === 'error') {
    indicatorColor = 'text-rose-400';
    icon = 'error';
  } else if (type === 'info') {
    indicatorColor = 'text-accent';
    icon = 'info';
  }

  return (
    <div 
      className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 bg-[#121214] border border-white/10 rounded-lg shadow-2xl transition-all`}
      style={{
        animation: show ? 'toastIn 0.2s ease' : 'toastOut 0.2s ease',
      }}
    >
      <span className={`material-symbols-outlined ${indicatorColor} text-lg`}>
        {icon}
      </span>
      <span className="text-xs font-medium text-on-surface">{message}</span>
      <button
        onClick={() => { setShow(false); onDismiss && onDismiss(); }}
        className="ml-2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
      >
        <span className="material-symbols-outlined text-sm">close</span>
      </button>
    </div>
  );
}
