
import React, { useState, useMemo, useEffect } from 'react';
import { LifeEvent } from '../types';
import { generatePeriodSummary } from '../services/geminiService';
import { ChevronLeft, ChevronRight, Sparkles, Calendar, Loader2, BookOpen, Quote, FileText, Share2, Trash2 } from 'lucide-react';

interface SummariesViewProps {
  events: LifeEvent[];
  userContext: string;
}

type PeriodMode = 'day' | 'week' | 'month' | 'year';

export const SummariesView: React.FC<SummariesViewProps> = ({ events, userContext }) => {
  const [mode, setMode] = useState<PeriodMode>('week');
  const [cursorDate, setCursorDate] = useState(new Date());
  const [isGenerating, setIsGenerating] = useState(false);
  const [summaryCache, setSummaryCache] = useState<Record<string, string>>({});

  // Load cache on mount
  useEffect(() => {
    const saved = localStorage.getItem('life_stream_summaries');
    if (saved) {
      try { setSummaryCache(JSON.parse(saved)); } catch (e) { console.error("Failed to load summaries", e); }
    }
  }, []);

  // Save cache on update
  useEffect(() => {
    if (Object.keys(summaryCache).length > 0) {
      localStorage.setItem('life_stream_summaries', JSON.stringify(summaryCache));
    }
  }, [summaryCache]);

  // Helper to adjust dates
  const navigateDate = (direction: -1 | 1) => {
    const newDate = new Date(cursorDate);
    if (mode === 'day') newDate.setDate(newDate.getDate() + direction);
    if (mode === 'week') newDate.setDate(newDate.getDate() + (direction * 7));
    if (mode === 'month') newDate.setMonth(newDate.getMonth() + direction);
    if (mode === 'year') newDate.setFullYear(newDate.getFullYear() + direction);
    setCursorDate(newDate);
  };

  // Filter events based on mode and cursor
  const { filteredEvents, label } = useMemo(() => {
    const start = new Date(cursorDate);
    const end = new Date(cursorDate);
    let labelText = '';

    if (mode === 'day') {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      labelText = start.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    } else if (mode === 'week') {
      const day = start.getDay();
      const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is sunday
      start.setDate(diff);
      start.setHours(0, 0, 0, 0);
      end.setDate(diff + 6);
      end.setHours(23, 59, 59, 999);
      labelText = `Week of ${start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
    } else if (mode === 'month') {
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      end.setMonth(end.getMonth() + 1);
      end.setDate(0);
      end.setHours(23, 59, 59, 999);
      labelText = start.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    } else if (mode === 'year') {
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
      end.setMonth(11, 31);
      end.setHours(23, 59, 59, 999);
      labelText = start.getFullYear().toString();
    }

    const filtered = events.filter(e => {
      const t = new Date(e.timestamp).getTime();
      return t >= start.getTime() && t <= end.getTime();
    });

    return { filteredEvents: filtered, label: labelText };
  }, [cursorDate, mode, events]);

  // Derived state for current view
  const cacheKey = `${mode}-${label}`;
  const generatedSummary = summaryCache[cacheKey] || null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const summary = await generatePeriodSummary(filteredEvents, label, userContext);
      setSummaryCache(prev => ({ ...prev, [cacheKey]: summary }));
    } catch (e) {
      console.error(e);
      alert("Failed to generate summary");
    } finally {
      setIsGenerating(false);
    }
  };

  const clearCurrentSummary = () => {
    if (confirm('Are you sure you want to delete this generated narrative?')) {
        setSummaryCache(prev => {
            const next = { ...prev };
            delete next[cacheKey];
            return next;
        });
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 space-y-8 pb-12">
      
      {/* HEADER & CONTROLS */}
      <div className="glass-panel rounded-[2.5rem] p-8 border-violet-500/20">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            
            {/* Mode Switcher */}
            <div className="flex bg-slate-900/50 p-1.5 rounded-2xl border border-violet-500/10">
              {(['day', 'week', 'month', 'year'] as PeriodMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${mode === m ? 'bg-violet-600 text-white shadow-lg' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Date Navigator */}
            <div className="flex items-center space-x-4 bg-slate-900/30 px-4 py-2 rounded-2xl border border-white/5">
              <button onClick={() => navigateDate(-1)} className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-all">
                <ChevronLeft size={20} />
              </button>
              <div className="flex flex-col items-center min-w-[160px]">
                <span className="text-xs font-bold text-violet-400 uppercase tracking-widest">Timeframe</span>
                <span className="text-lg font-black text-white">{label}</span>
              </div>
              <button onClick={() => navigateDate(1)} className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-all">
                <ChevronRight size={20} />
              </button>
            </div>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COL: Stats & Generate Button */}
        <div className="lg:col-span-1 space-y-6">
           {/* Quick Stats Card */}
           <div className="glass-panel rounded-3xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <Calendar size={100} />
              </div>
              <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-1">Events Logged</h3>
              <div className="text-4xl font-black text-white mb-4">{filteredEvents.length}</div>
              
              <div className="space-y-3">
                 {filteredEvents.slice(0, 5).map(e => (
                   <div key={e.id} className="flex items-center text-xs text-slate-400 border-b border-white/5 pb-2 last:border-0 last:pb-0">
                      <div className={`w-2 h-2 rounded-full mr-3 ${e.sentiment > 0 ? 'bg-emerald-500' : e.sentiment < 0 ? 'bg-rose-500' : 'bg-slate-500'}`}></div>
                      <span className="truncate">{e.title}</span>
                   </div>
                 ))}
                 {filteredEvents.length > 5 && <div className="text-xs text-slate-600 italic">+ {filteredEvents.length - 5} more events...</div>}
              </div>
           </div>

           {/* Action Button */}
           <button 
             onClick={handleGenerate}
             disabled={isGenerating || filteredEvents.length === 0}
             className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center space-x-3 shadow-xl transition-all ${
               isGenerating ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 
               filteredEvents.length === 0 ? 'bg-slate-800 text-slate-600 cursor-not-allowed' :
               generatedSummary ? 'bg-emerald-600 text-white hover:shadow-emerald-500/25 hover:scale-[1.02] active:scale-[0.98]' :
               'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:shadow-violet-500/25 hover:scale-[1.02] active:scale-[0.98]'
             }`}
           >
             {isGenerating ? (
               <><Loader2 size={18} className="animate-spin" /> <span>Analyzing...</span></>
             ) : generatedSummary ? (
                <><Sparkles size={18} /> <span>Regenerate Narrative</span></>
             ) : (
               <><Sparkles size={18} /> <span>Generate Narrative</span></>
             )}
           </button>
        </div>

        {/* RIGHT COL: Narrative Output */}
        <div className="lg:col-span-2">
          {generatedSummary ? (
            <div className="glass-panel rounded-[2.5rem] p-8 md:p-12 relative min-h-[400px] animate-in fade-in zoom-in-95 duration-500 border border-violet-500/30">
               <div className="absolute top-8 right-8 text-violet-500/20">
                 <Quote size={60} />
               </div>
               
               <div className="flex items-center space-x-3 mb-8">
                 <div className="bg-violet-600/20 p-2.5 rounded-xl text-violet-400">
                   <BookOpen size={24} />
                 </div>
                 <div>
                   <h2 className="text-2xl font-black text-white">Life Narrative</h2>
                   <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">AI Biographer • {label}</p>
                 </div>
               </div>

               <div className="prose prose-invert prose-violet max-w-none">
                 <div className="text-slate-300 leading-relaxed space-y-4 whitespace-pre-wrap font-medium text-lg">
                    {generatedSummary}
                 </div>
               </div>

               <div className="mt-8 pt-8 border-t border-white/5 flex justify-between">
                  <button onClick={clearCurrentSummary} className="flex items-center space-x-2 text-xs font-bold text-rose-500 hover:text-rose-400 transition-colors uppercase tracking-widest opacity-50 hover:opacity-100">
                     <Trash2 size={14} /> <span>Delete</span>
                  </button>
                  <button className="flex items-center space-x-2 text-xs font-bold text-slate-500 hover:text-white transition-colors uppercase tracking-widest">
                    <Share2 size={14} /> <span>Export Narrative</span>
                  </button>
               </div>
            </div>
          ) : (
            <div className="glass-panel rounded-[2.5rem] p-12 h-full flex flex-col items-center justify-center text-center border-2 border-dashed border-violet-500/10 min-h-[400px]">
               <div className="w-24 h-24 bg-slate-900 rounded-full flex items-center justify-center mb-6 text-slate-600">
                 <FileText size={40} />
               </div>
               <h3 className="text-2xl font-black text-white mb-2">Ready to Analyze</h3>
               <p className="text-slate-500 max-w-sm mb-8">Select a timeframe and click generate to receive a deep narrative analysis of your life events, patterns, and emotional journey.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
