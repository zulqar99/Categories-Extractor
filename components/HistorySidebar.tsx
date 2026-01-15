import React from 'react';
import { HistoryItem } from '../types';
import { History, Clock, ChevronRight, Trash2 } from 'lucide-react';

interface HistorySidebarProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
  isOpen: boolean;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ history, onSelect, onClear, isOpen }) => {
  if (!isOpen) return null;

  return (
    <div className="w-80 bg-slate-900 border-r border-slate-700 h-screen overflow-y-auto flex flex-col fixed md:relative z-20 transition-all duration-300">
      <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-900 sticky top-0">
        <div className="flex items-center gap-2 text-slate-100 font-semibold">
          <History className="w-5 h-5 text-indigo-400" />
          <span>Recent Orders</span>
        </div>
        {history.length > 0 && (
            <button 
                onClick={onClear}
                className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
            >
                <Trash2 className="w-3 h-3" /> Clear
            </button>
        )}
      </div>

      <div className="flex-1 p-2 space-y-2">
        {history.length === 0 ? (
          <div className="text-slate-500 text-sm text-center mt-10 p-4">
            No history yet. Process a client requirement to see it here.
          </div>
        ) : (
          history.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelect(item)}
              className="w-full text-left p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-indigo-500/50 transition-all group"
            >
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs text-indigo-400 font-mono">
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-indigo-400" />
              </div>
              <p className="text-slate-300 text-sm line-clamp-2 font-medium">
                {item.input}
              </p>
              <div className="mt-2 flex gap-1 flex-wrap">
                {item.result.categories.slice(0, 2).map((cat, idx) => (
                  <span key={idx} className="text-[10px] bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700">
                    {cat.category}
                  </span>
                ))}
                {item.result.categories.length > 2 && (
                    <span className="text-[10px] text-slate-500 px-1 py-0.5">+{item.result.categories.length - 2}</span>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default HistorySidebar;
