
import React, { useState, useMemo } from 'react';
import { LifeEvent, Category } from '../types';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, X, Info, TrendingUp, TrendingDown } from 'lucide-react';
import * as Icons from 'lucide-react';

interface CalendarViewProps {
  events: LifeEvent[];
  categories: Category[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({ events, categories }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Calendar Logic
  const { daysArray, paddingDays, monthLabel } = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const padding = Array(firstDayOfMonth).fill(null);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    
    return { 
      daysArray: days, 
      paddingDays: padding,
      monthLabel: new Date(year, month).toLocaleString('en-US', { month: 'long', year: 'numeric' })
    };
  }, [year, month]);

  const changeMonth = (offset: number) => {
    const newDate = new Date(year, month + offset, 1);
    setCurrentDate(newDate);
    setSelectedDate(null);
  };

  // Event Mapping
  const getEventsForDay = (day: number) => {
    return events.filter(e => {
      const eDate = new Date(e.timestamp);
      return eDate.getDate() === day && 
             eDate.getMonth() === month && 
             eDate.getFullYear() === year;
    });
  };

  const selectedDayEvents = useMemo(() => {
    if (!selectedDate) return [];
    return events.filter(e => {
      const eDate = new Date(e.timestamp);
      return eDate.getDate() === selectedDate.getDate() && 
             eDate.getMonth() === selectedDate.getMonth() && 
             eDate.getFullYear() === selectedDate.getFullYear();
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [selectedDate, events]);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12 animate-in fade-in duration-500">
      
      {/* CALENDAR GRID */}
      <div className="lg:col-span-2 glass-panel rounded-[2.5rem] p-6 sm:p-8">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-white">{monthLabel}</h2>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Timeline Overview</p>
          </div>
          <div className="flex bg-slate-900/50 p-1 rounded-xl border border-violet-500/10">
            <button onClick={() => changeMonth(-1)} className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all">
              <ChevronLeft size={20} />
            </button>
            <button onClick={() => setCurrentDate(new Date())} className="px-3 text-xs font-black text-violet-400 hover:text-white uppercase tracking-wider">
              Today
            </button>
            <button onClick={() => changeMonth(1)} className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-7 mb-4">
          {weekDays.map(d => (
            <div key={d} className="text-center text-[10px] font-black text-slate-500 uppercase tracking-widest py-2">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 auto-rows-fr gap-2 sm:gap-3">
          {paddingDays.map((_, i) => (
            <div key={`pad-${i}`} className="h-20 sm:h-28 rounded-2xl bg-slate-900/20 border border-white/5 opacity-50"></div>
          ))}

          {daysArray.map(day => {
            const dayEvents = getEventsForDay(day);
            const isToday = new Date().getDate() === day && new Date().getMonth() === month && new Date().getFullYear() === year;
            const isSelected = selectedDate?.getDate() === day && selectedDate?.getMonth() === month;
            
            // Sentiment Calculation
            const avgSentiment = dayEvents.length > 0 
                ? dayEvents.reduce((acc, e) => acc + e.sentiment, 0) / dayEvents.length 
                : 0;
            const isHighPositive = avgSentiment > 0.25;
            const isHighNegative = avgSentiment < -0.25;
            
            // Determine max items to show in condensed view
            const maxCondensed = 10;
            const visibleEvents = dayEvents.slice(0, maxCondensed);
            const hasHidden = dayEvents.length > maxCondensed;

            return (
              <button 
                key={day}
                onClick={() => setSelectedDate(new Date(year, month, day))}
                className={`
                  relative h-20 sm:h-28 rounded-2xl border transition-all duration-300 group flex flex-col items-start justify-start p-2 sm:p-2.5 hover:z-50
                  ${isSelected ? 'bg-violet-600 border-violet-400 shadow-xl shadow-violet-500/20 scale-105 z-40' : 
                    isToday ? 'bg-slate-800/80 border-violet-500/50' : 
                    'bg-slate-900/40 border-white/5 hover:border-violet-500/30 hover:bg-slate-800/60'}
                  ${!isSelected && isHighPositive ? 'shadow-[inset_0_0_15px_rgba(16,185,129,0.05)] border-emerald-500/20' : ''}
                  ${!isSelected && isHighNegative ? 'shadow-[inset_0_0_15px_rgba(244,63,94,0.05)] border-rose-500/20' : ''}
                `}
              >
                <div className="flex justify-between w-full">
                  <span className={`text-sm font-black ${isSelected ? 'text-white' : isToday ? 'text-violet-400' : 'text-slate-400 group-hover:text-slate-200'}`}>
                    {day}
                  </span>
                  {dayEvents.length > 0 && (
                    <span className={`text-[8px] font-bold ${isSelected ? 'text-violet-200' : 'text-slate-600'} opacity-60`}>
                      {dayEvents.length}
                    </span>
                  )}
                </div>

                {/* Condensed Event Indicators: Grid of pills */}
                <div className="mt-auto w-full">
                   <div className="grid grid-cols-4 sm:grid-cols-5 gap-1">
                      {visibleEvents.map((ev) => (
                        <div 
                          key={ev.id} 
                          className={`
                            h-1 sm:h-1.5 rounded-full w-full transition-all
                            ${ev.sentiment > 0.3 ? 'bg-emerald-400' : 
                              ev.sentiment < -0.3 ? 'bg-rose-400' : 
                              'bg-slate-500'}
                            ${isSelected ? 'bg-opacity-100 ring-[0.5px] ring-white/30' : 'bg-opacity-60 group-hover:bg-opacity-90'}
                          `}
                        />
                      ))}
                      {hasHidden && (
                        <div className="flex items-center justify-center h-1 sm:h-1.5">
                           <div className={`w-0.5 h-0.5 rounded-full mx-px ${isSelected ? 'bg-white' : 'bg-slate-500'}`}></div>
                           <div className={`w-0.5 h-0.5 rounded-full mx-px ${isSelected ? 'bg-white' : 'bg-slate-500'}`}></div>
                           <div className={`w-0.5 h-0.5 rounded-full mx-px ${isSelected ? 'bg-white' : 'bg-slate-500'}`}></div>
                        </div>
                      )}
                   </div>
                </div>

                {/* Enhanced Tooltip on Hover */}
                {dayEvents.length > 0 && (
                   <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-56 bg-[#0f0720] border border-violet-500/20 rounded-xl p-3 shadow-[0_10px_40px_rgba(0,0,0,0.5)] opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-50 text-left scale-95 group-hover:scale-100 origin-bottom transform translate-y-2 group-hover:translate-y-0">
                      <div className="flex justify-between items-center border-b border-white/10 pb-2 mb-2">
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{new Date(year, month, day).toLocaleDateString(undefined, {weekday:'short', day:'numeric'})}</span>
                        <div className={`flex items-center space-x-1 text-[9px] font-black ${isHighPositive ? 'text-emerald-400' : isHighNegative ? 'text-rose-400' : 'text-slate-500'}`}>
                           {isHighPositive && <TrendingUp size={10} />}
                           {isHighNegative && <TrendingDown size={10} />}
                           <span>{dayEvents.length} Events</span>
                        </div>
                      </div>
                      
                      <div className="space-y-2 max-h-[160px] overflow-hidden">
                        {dayEvents.slice(0, 5).map(e => {
                           const catColor = categories.find(c => c.name === e.category)?.color || '#94a3b8';
                           return (
                           <div key={e.id} className="flex items-start space-x-2.5">
                             <div className={`mt-1 w-1.5 h-1.5 rounded-full shrink-0 ${e.sentiment > 0.3 ? 'bg-emerald-500' : e.sentiment < -0.3 ? 'bg-rose-500' : 'bg-slate-600'}`}></div>
                             <div className="min-w-0 flex-1">
                               <p className="text-[10px] text-slate-200 font-bold truncate leading-tight mb-0.5">{e.title}</p>
                               <p className="text-[8px] text-slate-500 truncate leading-tight flex items-center">
                                  <span className="w-1.5 h-1.5 rounded-sm mr-1 inline-block opacity-70" style={{backgroundColor: catColor}}></span>
                                  {e.category}
                               </p>
                             </div>
                           </div>
                        )})}
                      </div>
                      
                      {dayEvents.length > 5 && (
                        <div className="mt-2 pt-2 border-t border-white/5 text-center">
                          <span className="text-[9px] text-violet-400 font-bold italic">+{dayEvents.length - 5} more events</span>
                        </div>
                      )}
                      
                      {/* Arrow */}
                      <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-[#0f0720]"></div>
                      <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-violet-500/20 -z-10 mt-[1px]"></div>
                   </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* SIDE PANEL: DETAILS */}
      <div className="lg:col-span-1">
        <div className="glass-panel rounded-[2.5rem] p-6 h-full min-h-[500px] flex flex-col border border-violet-500/20 relative overflow-hidden">
          
          {selectedDate ? (
             <div className="animate-in slide-in-from-right-8 duration-500 flex flex-col h-full">
                <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/5">
                   <div>
                     <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Selected Date</p>
                     <h3 className="text-3xl font-black text-white">
                       {selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                     </h3>
                   </div>
                   <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-violet-400">
                     <CalendarIcon size={24} />
                   </div>
                </div>

                <div className="flex-grow overflow-y-auto pr-2 space-y-4 custom-scrollbar">
                  {selectedDayEvents.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 text-center opacity-50 mt-10">
                       <Clock size={40} className="mb-3 text-slate-600"/>
                       <p className="text-sm font-bold text-slate-500">No memories recorded.</p>
                       <p className="text-[10px] uppercase tracking-widest text-slate-600 mt-1">Enjoy the silence</p>
                    </div>
                  ) : (
                    selectedDayEvents.map((event, idx) => {
                       const category = categories.find(c => c.name === event.category) || categories[0];
                       const IconComp = (Icons as any)[category.icon] || Icons.Star;
                       
                       return (
                        <div key={event.id} className="relative pl-6 pb-2 group">
                           {/* Timeline line */}
                           <div className="absolute left-0 top-2 bottom-0 w-px bg-slate-800 group-last:bottom-auto group-last:h-full"></div>
                           <div className={`absolute left-[-4px] top-2.5 w-2 h-2 rounded-full border border-slate-900 ${
                             event.sentiment > 0.3 ? 'bg-emerald-500' : event.sentiment < -0.3 ? 'bg-rose-500' : 'bg-slate-500'
                           }`}></div>

                           <div className="bg-slate-900/40 hover:bg-slate-800/60 p-4 rounded-2xl border border-white/5 transition-all">
                              <div className="flex justify-between items-start mb-2">
                                <span className="text-[10px] font-black text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-md uppercase tracking-wider">
                                  {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                <div style={{ color: category.color }} title={category.name}>
                                  <IconComp size={14} />
                                </div>
                              </div>
                              <h4 className="font-bold text-white text-sm mb-1 leading-tight">{event.title}</h4>
                              <p className="text-xs text-slate-400 line-clamp-2">{event.description}</p>
                           </div>
                        </div>
                       );
                    })
                  )}
                </div>
                
                <button onClick={() => setSelectedDate(null)} className="mt-6 w-full py-3 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 text-xs font-black uppercase tracking-widest transition-all">
                  Close Day View
                </button>
             </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center opacity-60">
               <div className="w-32 h-32 rounded-full bg-slate-900/50 flex items-center justify-center mb-6 border border-violet-500/10 animate-pulse">
                 <CalendarIcon size={48} className="text-slate-600" />
               </div>
               <h3 className="text-xl font-black text-white mb-2">Select a Date</h3>
               <p className="text-sm text-slate-500 max-w-[200px]">Click any day on the grid to inspect your timeline details.</p>
            </div>
          )}

        </div>
      </div>

    </div>
  );
};
