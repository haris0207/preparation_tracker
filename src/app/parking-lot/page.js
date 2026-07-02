'use client';
import { useState, useEffect } from 'react';
import DailyLogModal from '@/components/DailyLogModal';
import Toast from '@/components/Toast';

export default function ParkingLotPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newQuestion, setNewQuestion] = useState('');
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success', visible: false });
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/parking-lot');
      setItems(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [refreshKey]);

  // Listen for global custom event to trigger log modal from sidebar
  useEffect(() => {
    const handleOpenModal = () => setModalOpen(true);
    window.addEventListener('open-log-modal', handleOpenModal);
    return () => window.removeEventListener('open-log-modal', handleOpenModal);
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    try {
      const res = await fetch('/api/parking-lot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: newQuestion.trim() }),
      });
      if (res.ok) {
        setNewQuestion('');
        setToast({ message: 'Curiosity added to Parking Lot', type: 'success', visible: true });
        fetchItems();
      }
    } catch {
      setToast({ message: 'Failed to add item', type: 'error', visible: true });
    }
  };

  const toggleExplored = async (item) => {
    const newStatus = item.status === 'explored' ? 'unexplored' : 'explored';
    try {
      const res = await fetch('/api/parking-lot', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: item.id, 
          updates: { 
            status: newStatus, 
            exploredDate: newStatus === 'explored' ? new Date().toISOString().split('T')[0] : null 
          } 
        }),
      });
      if (res.ok) {
        setToast({ 
          message: newStatus === 'explored' ? 'Marked as explored' : 'Moved back to open questions', 
          type: 'info', 
          visible: true 
        });
        fetchItems();
      }
    } catch {
      setToast({ message: 'Failed to update item', type: 'error', visible: true });
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch('/api/parking-lot', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setToast({ message: 'Item deleted', type: 'info', visible: true });
        fetchItems();
      }
    } catch {
      setToast({ message: 'Failed to delete item', type: 'error', visible: true });
    }
  };

  const handleLogSave = () => {
    setToast({ message: 'Session logged successfully', type: 'success', visible: true });
    setRefreshKey(k => k + 1);
  };

  const filtered = items.filter(i => {
    if (filter === 'unexplored') return i.status === 'unexplored';
    if (filter === 'explored') return i.status === 'explored';
    return true;
  });

  const unexplored = items.filter(i => i.status === 'unexplored').length;
  const explored = items.filter(i => i.status === 'explored').length;

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 w-48 bg-surface-container rounded-lg" />
        <div className="h-14 w-full bg-surface-container rounded-xl" />
        <div className="h-10 w-64 bg-surface-container rounded-lg" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-20 bg-surface-container rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header Section */}
      <div className="flex items-start gap-4">
        <div className="bg-surface-container p-3 rounded-xl border border-white/10 shadow-[0_0_20px_rgba(99,102,241,0.1)]">
          <span className="material-symbols-outlined text-primary text-3xl filled-icon">lightbulb</span>
        </div>
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-1">Parking Lot</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant">Curiosity notebook</p>
        </div>
      </div>

      {/* Input Bar */}
      <form onSubmit={handleAdd} className="relative group">
        <div className="absolute inset-0 bg-primary/5 rounded-xl blur-md group-hover:bg-primary/10 transition-all duration-300 pointer-events-none" />
        <div className="relative flex items-center bg-surface-container border border-white/10 rounded-xl p-2 focus-within:border-white/30 focus-within:shadow-[0_0_15px_rgba(255,255,255,0.05)] transition-all">
          <span className="material-symbols-outlined text-on-surface-variant ml-3 mr-2">add_task</span>
          <input 
            className="w-full bg-transparent border-none text-on-surface font-body-md placeholder:text-on-surface-variant/50 focus:ring-0 focus:outline-none px-2" 
            placeholder="What are you curious about?" 
            type="text"
            value={newQuestion}
            onChange={e => setNewQuestion(e.target.value)}
          />
          <button 
            type="submit" 
            disabled={!newQuestion.trim()}
            className="bg-primary text-background p-2 rounded-lg hover:bg-white/90 active:scale-95 transition-all shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[20px] font-bold">add</span>
          </button>
        </div>
      </form>

      {/* Filters tabs */}
      <div className="flex gap-4 border-b border-white/10 pb-4">
        <button 
          onClick={() => setFilter('all')}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-label-sm text-label-sm border transition-colors cursor-pointer ${
            filter === 'all' 
              ? 'bg-white/10 text-on-surface border-white/20' 
              : 'text-on-surface-variant hover:bg-white/5 border-transparent'
          }`}
        >
          All <span className="bg-surface-container-highest px-2 py-0.5 rounded-full text-[10px] font-mono">{items.length}</span>
        </button>
        <button 
          onClick={() => setFilter('unexplored')}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-label-sm text-label-sm border transition-colors cursor-pointer ${
            filter === 'unexplored' 
              ? 'bg-white/10 text-on-surface border-white/20' 
              : 'text-on-surface-variant hover:bg-white/5 border-transparent'
          }`}
        >
          Open <span className="bg-surface-container-low px-2 py-0.5 rounded-full text-[10px] font-mono">{unexplored}</span>
        </button>
        <button 
          onClick={() => setFilter('explored')}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-label-sm text-label-sm border transition-colors cursor-pointer ${
            filter === 'explored' 
              ? 'bg-white/10 text-on-surface border-white/20' 
              : 'text-on-surface-variant hover:bg-white/5 border-transparent'
          }`}
        >
          Done <span className="bg-surface-container-low px-2 py-0.5 rounded-full text-[10px] font-mono">{explored}</span>
        </button>
      </div>

      {/* List Area */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-4 border border-white/5">
            <span className="material-symbols-outlined text-3xl text-on-surface-variant">auto_awesome</span>
          </div>
          <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">No questions yet</h3>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
            Jot down curiosities here to revisit later on Sundays without breaking your current study flow.
          </p>
        </div>
      ) : (
        <div className="space-y-3 stagger-children">
          {filtered.map(item => {
            const isDone = item.status === 'explored';
            return (
              <div 
                key={item.id} 
                className={`bg-[#121214] border border-white/10 rounded-xl p-4 flex items-start gap-4 hover:border-white/20 transition-all group ${
                  isDone ? 'opacity-50' : ''
                }`}
              >
                <div className="pt-1">
                  <input 
                    type="checkbox" 
                    checked={isDone}
                    onChange={() => toggleExplored(item)}
                    className="custom-checkbox"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`font-body-lg text-body-lg text-on-surface mb-2 break-words ${isDone ? 'line-through opacity-70' : ''}`}>
                    {item.question}
                  </p>
                  <div className="flex items-center gap-4 text-on-surface-variant font-label-sm text-label-sm font-mono text-xs">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">calendar_today</span> 
                      {item.dateAdded}
                    </span>
                    {isDone && item.exploredDate && (
                      <span className="text-green-400">Done: {item.exploredDate}</span>
                    )}
                  </div>
                </div>
                <button 
                  onClick={() => handleDelete(item.id)}
                  className="text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-rose-400 transition-all p-2 rounded-lg hover:bg-rose-500/10 cursor-pointer"
                >
                  <span className="material-symbols-outlined">delete</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* DailyLogModal */}
      <DailyLogModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        onSave={handleLogSave} 
        subjects={[]} 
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
