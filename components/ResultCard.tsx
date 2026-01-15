import React, { useState } from 'react';
import { Copy, Check, MapPin, BarChart3 } from 'lucide-react';
import { CategoryResult } from '../types';

interface ResultCardProps {
  item: CategoryResult;
  index: number;
}

const ResultCard: React.FC<ResultCardProps> = ({ item, index }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(item.category);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Color coding based on specificity volume
  const getVolumeColor = (vol: string) => {
    switch (vol) {
      case 'Major': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Moderate': return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      case 'Specific': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Niche': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  return (
    <div 
        className="group relative flex items-center justify-between p-4 bg-slate-800 rounded-xl border border-slate-700 hover:border-indigo-500/50 transition-all duration-200 shadow-sm"
        style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 mt-1">
          <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-slate-500 font-mono text-xs border border-slate-700">
            {index + 1}
          </div>
        </div>
        
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            {item.category}
            <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border font-medium ${getVolumeColor(item.estimatedVolume)}`}>
              {item.estimatedVolume}
            </span>
          </h3>
          <p className="text-sm text-slate-400">{item.relevance}</p>
        </div>
      </div>

      <button
        onClick={handleCopy}
        className="flex-shrink-0 ml-4 p-2 rounded-lg bg-slate-900 text-slate-400 hover:text-white hover:bg-indigo-600 transition-colors border border-slate-700 hover:border-indigo-500"
        title="Copy Category"
      >
        {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
      </button>
    </div>
  );
};

export default ResultCard;
