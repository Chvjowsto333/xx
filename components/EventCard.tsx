
import React from 'react';
import * as Icons from 'lucide-react';
import { LifeEvent, Category } from '../types';

interface EventCardProps {
  event: LifeEvent;
  onDelete: (id: string) => void;
  categories: Category[];
}

const CategoryIcon = ({ categoryName, categories }: { categoryName: string, categories: Category[] }) => {
  const category = categories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
  const IconComponent = category && (Icons as any)[category.icon] ? (Icons as any)[category.icon] : Icons.Star;
  const color = category?.color || '#a78bfa';

  return (
    <div title={`Category: ${categoryName}`} className="flex items-center">
      <IconComponent size={18} className="md:w-5 md:h-5" style={{ color }} />
    </div>
  );
};

export const EventCard: React.FC<EventCardProps> = ({ event, onDelete, categories }) => {
  const isPositive = event.sentiment > 0.3;
  const isNegative = event.sentiment < -0.3;
  
  const sentimentColor = isPositive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                        isNegative ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 
                        'bg-slate-500/10 text-slate-400 border-slate-500/20';

  return (
    <div className="relative flex items-start space-x-3 sm:space-x-6 pb-8 md:pb-12 group last:pb-0">
      {/* Visual Dot on Timeline */}
      <div className="flex flex-col items-center shrink-0">
        <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl border-2 border-slate-900 glass-panel shadow-2xl flex items-center justify-center z-10 transition-all duration-500 group-hover:scale-110 group-hover:border-violet-500/40">
          <CategoryIcon categoryName={event.category} categories={categories} />
        </div>
        <div className="flex-grow w-px sm:w-0.5 bg-gradient-to-b from-violet-500/30 via-violet-500/10 to-transparent mt-2 sm:mt-3"></div>
      </div>
      
      {/* Content Card */}
      <div className="flex-grow glass-panel rounded-2xl sm:rounded-[2rem] p-4 sm:p-7 shadow-lg transition-all duration-500 group-hover:shadow-violet-600/10 group-hover:border-violet-500/50 cursor-default min-w-0">
        <div className="flex justify-between items-start mb-3 sm:mb-4">
          <div className="flex flex-col min-w-0">
            <span className="text-[9px] font-black text-violet-500 uppercase tracking-widest mb-1 opacity-80">
              {new Date(event.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            <h3 className="text-lg sm:text-2xl font-black text-white tracking-tight leading-tight transition-colors group-hover:text-violet-300 truncate pr-2">{event.title}</h3>
          </div>
          <button 
            onClick={() => onDelete(event.id)}
            className="p-1.5 sm:p-2 text-slate-700 hover:text-rose-400 transition-all opacity-40 group-hover:opacity-100 hover:bg-slate-800 rounded-lg sm:rounded-xl shrink-0"
            title="Purge Memory"
          >
            <Icons.Trash2 size={16} className="sm:w-4.5 sm:h-4.5" />
          </button>
        </div>

        <p className="text-slate-400 text-sm sm:text-lg mb-6 sm:mb-8 leading-relaxed font-medium line-clamp-3 sm:line-clamp-none">
          {event.description}
        </p>
        
        <div className="flex flex-wrap gap-2 items-center">
          <span className={`px-2.5 sm:px-4 py-1 rounded-full text-[8px] sm:text-[10px] font-black uppercase tracking-widest border whitespace-nowrap ${sentimentColor}`}>
            {isPositive ? 'Positive' : isNegative ? 'Negative' : 'Neutral'}
          </span>
          <div className="hidden sm:block h-3 w-px bg-slate-800 mx-1"></div>
          <span className="px-2.5 sm:px-4 py-1 rounded-full bg-slate-900/50 text-slate-400 text-[8px] sm:text-[10px] font-black uppercase tracking-widest border border-slate-800 whitespace-nowrap">
            Impact: <span className="text-white ml-0.5">{event.significance}</span>
          </span>
          <span className="px-2.5 sm:px-4 py-1 rounded-full bg-slate-900/50 text-slate-400 text-[8px] sm:text-[10px] font-black uppercase tracking-widest border border-slate-800 whitespace-nowrap">
            {event.category}
          </span>
        </div>
      </div>
    </div>
  );
};
