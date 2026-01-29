
import React, { useState, useEffect, useMemo } from 'react';
import { LifeEvent, DEFAULT_CATEGORIES, Category, UserProfile } from './types';
import { EventInput } from './components/EventInput';
import { EventCard } from './components/EventCard';
import { StatsDashboard } from './components/StatsDashboard';
import { SummariesView } from './components/SummariesView';
import { CalendarView } from './components/CalendarView';
import * as Icons from 'lucide-react';
import { LayoutGrid, ListTodo, History, Settings, Plus, X, Sparkles, UserCircle, BrainCircuit, MapPin, Briefcase, BookOpen, CalendarRange } from 'lucide-react';

const ICON_OPTIONS = [
  'Briefcase', 'Heart', 'Users', 'User', 'DollarSign', 'Plane', 'BookOpen', 
  'Star', 'Camera', 'Coffee', 'Globe', 'Home', 'Music', 'Smile', 'Trophy'
];

const COLOR_OPTIONS = [
  '#a78bfa', '#f87171', '#fbbf24', '#34d399', '#60a5fa', '#f472b6', '#818cf8', 
  '#94a3b8', '#c084fc', '#f43f5e', '#a855f7', '#22d3ee'
];

const App: React.FC = () => {
  const [events, setEvents] = useState<LifeEvent[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [profile, setProfile] = useState<UserProfile>({ 
    name: '', 
    location: '', 
    occupation: '', 
    bio: '', 
    contextMarkers: [] 
  });
  const [view, setView] = useState<'timeline' | 'dashboard' | 'summaries' | 'calendar' | 'settings'>('calendar');
  
  const [newCatName, setNewCatName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('Star');
  const [selectedColor, setSelectedColor] = useState('#a78bfa');
  const [newMarker, setNewMarker] = useState('');

  useEffect(() => {
    const savedEvents = localStorage.getItem('life_stream_events');
    if (savedEvents) try { setEvents(JSON.parse(savedEvents)); } catch (e) { console.error(e); }
    
    const savedCats = localStorage.getItem('life_stream_categories');
    if (savedCats) try { setCategories(JSON.parse(savedCats)); } catch (e) { console.error(e); }
    
    const savedProfile = localStorage.getItem('life_stream_profile');
    if (savedProfile) {
      try { 
        const parsed = JSON.parse(savedProfile);
        setProfile({
          name: parsed.name || '',
          location: parsed.location || '',
          occupation: parsed.occupation || '',
          bio: parsed.bio || '',
          contextMarkers: parsed.contextMarkers || []
        });
      } catch (e) { console.error(e); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('life_stream_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('life_stream_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('life_stream_profile', JSON.stringify(profile));
  }, [profile]);

  const userContextString = useMemo(() => {
    return `User Name: ${profile.name}\nLocation: ${profile.location}\nOccupation: ${profile.occupation}\nDescription: ${profile.bio}\nKnown Context: ${profile.contextMarkers.join(', ')}`;
  }, [profile]);

  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [events]);

  const handleAddEvent = (event: LifeEvent) => setEvents(prev => [event, ...prev]);
  const handleDeleteEvent = (id: string) => {
    if (confirm("Usunąć ten wpis?")) setEvents(prev => prev.filter(e => e.id !== id));
  };

  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    setCategories(prev => [...prev, { name: newCatName.trim(), icon: selectedIcon, color: selectedColor }]);
    setNewCatName('');
  };

  const handleDeleteCategory = (catName: string) => setCategories(prev => prev.filter(c => c.name !== catName));

  const handleAddMarker = () => {
    if (!newMarker.trim()) return;
    setProfile(prev => ({ ...prev, contextMarkers: [...prev.contextMarkers, newMarker.trim()] }));
    setNewMarker('');
  };

  const removeMarker = (index: number) => {
    setProfile(prev => ({ ...prev, contextMarkers: prev.contextMarkers.filter((_, i) => i !== index) }));
  };

  return (
    <div className="min-h-screen pb-24 text-slate-100 overflow-x-hidden">
      <nav className="sticky top-0 z-50 glass-panel border-b border-violet-500/20 px-4 md:px-6 py-4 mb-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <div className="bg-violet-600 text-white p-2 rounded-2xl shadow-xl shadow-violet-500/20">
              <History size={24} />
            </div>
            <h1 className="text-2xl font-black tracking-tighter text-white">LifeStream</h1>
          </div>
          <div className="flex bg-slate-900/50 p-1.5 rounded-2xl border border-violet-500/10 w-full sm:w-auto overflow-x-auto">
            <button onClick={() => setView('timeline')} className={`flex-1 sm:flex-none flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${view === 'timeline' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              <ListTodo size={18} className="mr-2" /> Timeline
            </button>
            <button onClick={() => setView('dashboard')} className={`flex-1 sm:flex-none flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${view === 'dashboard' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              <LayoutGrid size={18} className="mr-2" /> Insights
            </button>
            <button onClick={() => setView('calendar')} className={`flex-1 sm:flex-none flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${view === 'calendar' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              <CalendarRange size={18} className="mr-2" /> Calendar
            </button>
            <button onClick={() => setView('summaries')} className={`flex-1 sm:flex-none flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${view === 'summaries' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              <BookOpen size={18} className="mr-2" /> Narratives
            </button>
            <button onClick={() => setView('settings')} className={`flex-1 sm:flex-none flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${view === 'settings' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              <Settings size={18} className="mr-2" /> Custom
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 md:px-6">
        {view !== 'settings' && view !== 'summaries' && view !== 'calendar' && <EventInput onAddEvent={handleAddEvent} categories={categories} userContext={userContextString} />}
        
        {view === 'dashboard' && <StatsDashboard events={events} />}
        
        {view === 'calendar' && <CalendarView events={events} categories={categories} />}
        
        {view === 'summaries' && <SummariesView events={events} userContext={userContextString} />}

        {view === 'timeline' && (
          <div className="space-y-4">
            {events.length === 0 ? (
              <div className="text-center py-20 glass-panel rounded-3xl border-2 border-dashed border-violet-500/20">
                <Sparkles size={40} className="mx-auto text-violet-500 mb-4" />
                <h3 className="text-2xl font-black">Twoja historia się zaczyna...</h3>
              </div>
            ) : (
              <div className="ml-2 sm:ml-6 border-l-2 border-violet-500/20 pl-6 sm:pl-10 space-y-4">
                {sortedEvents.map(event => <EventCard key={event.id} event={event} onDelete={handleDeleteEvent} categories={categories} />)}
              </div>
            )}
          </div>
        )}

        {view === 'settings' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
            {/* PERSONAL IDENTITY PROFILE SECTION */}
            <div className="glass-panel rounded-3xl p-8 border-violet-500/30">
               <div className="flex items-center mb-8">
                 <div className="bg-violet-600/20 p-3 rounded-2xl mr-4 text-violet-400">
                   <UserCircle size={32} />
                 </div>
                 <div>
                   <h2 className="text-2xl font-black text-white">Identity Profile</h2>
                   <p className="text-xs text-slate-500 font-bold uppercase">Basic Information & Persona</p>
                 </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-6">
                   <div>
                     <label className="text-[10px] font-black text-violet-400 uppercase tracking-widest block mb-2">Display Name</label>
                     <input 
                       type="text" 
                       value={profile.name}
                       onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                       placeholder="e.g. Alex"
                       className="w-full bg-slate-800/50 border border-violet-500/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-violet-500 outline-none"
                     />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                     <div>
                       <label className="text-[10px] font-black text-violet-400 uppercase tracking-widest block mb-2">Location</label>
                       <div className="relative">
                         <MapPin className="absolute left-3 top-3 text-slate-500" size={18} />
                         <input 
                           type="text" 
                           value={profile.location}
                           onChange={(e) => setProfile(prev => ({ ...prev, location: e.target.value }))}
                           placeholder="City, Country"
                           className="w-full bg-slate-800/50 border border-violet-500/10 rounded-xl pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-violet-500 outline-none"
                         />
                       </div>
                     </div>
                     <div>
                       <label className="text-[10px] font-black text-violet-400 uppercase tracking-widest block mb-2">Occupation</label>
                       <div className="relative">
                         <Briefcase className="absolute left-3 top-3 text-slate-500" size={18} />
                         <input 
                           type="text" 
                           value={profile.occupation}
                           onChange={(e) => setProfile(prev => ({ ...prev, occupation: e.target.value }))}
                           placeholder="Role / Title"
                           className="w-full bg-slate-800/50 border border-violet-500/10 rounded-xl pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-violet-500 outline-none"
                         />
                       </div>
                     </div>
                   </div>
                 </div>

                 <div className="space-y-6">
                   <div>
                     <label className="text-[10px] font-black text-violet-400 uppercase tracking-widest block mb-2">Detailed Bio / Lifestyle</label>
                     <textarea 
                       value={profile.bio}
                       onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                       placeholder="Tell the AI about your life goals, routines, and family structure for better context..."
                       className="w-full bg-slate-800/50 border border-violet-500/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-violet-500 outline-none min-h-[124px]"
                     />
                   </div>
                 </div>
               </div>
            </div>

            {/* CONTEXT ENGINE SECTION */}
            <div className="glass-panel rounded-3xl p-8 border-violet-500/30">
               <div className="flex items-center mb-8">
                 <div className="bg-violet-600/20 p-3 rounded-2xl mr-4 text-violet-400">
                   <BrainCircuit size={32} />
                 </div>
                 <div>
                   <h2 className="text-2xl font-black text-white">Context Engine</h2>
                   <p className="text-xs text-slate-500 font-bold uppercase">Define relationships & knowledge base for the AI</p>
                 </div>
               </div>

               <div className="bg-slate-900/40 p-6 rounded-2xl border border-violet-500/10 max-w-2xl">
                 <label className="text-[10px] font-black text-violet-400 uppercase tracking-widest block mb-4">Context Markers (Relationships, Specific Projects, Pets)</label>
                 <div className="flex gap-2 mb-4">
                   <input 
                     type="text" 
                     value={newMarker}
                     onChange={(e) => setNewMarker(e.target.value)}
                     placeholder="e.g. Wife: Anna, Project: Project Alpha..."
                     className="flex-grow bg-slate-800/50 border border-violet-500/10 rounded-xl px-4 py-2.5 text-white outline-none"
                     onKeyDown={(e) => e.key === 'Enter' && handleAddMarker()}
                   />
                   <button onClick={handleAddMarker} className="p-2.5 bg-violet-600 rounded-xl text-white hover:bg-violet-500 transition-all"><Plus size={20}/></button>
                 </div>
                 <div className="flex flex-wrap gap-2">
                   {profile.contextMarkers.length === 0 && (
                     <p className="text-[10px] text-slate-600 font-bold uppercase italic">Brak zdefiniowanych znaczników kontekstowych.</p>
                   )}
                   {profile.contextMarkers.map((m, i) => (
                     <span key={i} className="bg-violet-500/10 border border-violet-500/20 text-violet-300 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center animate-in zoom-in-95">
                       {m} <X size={14} className="ml-2 cursor-pointer hover:text-white transition-colors" onClick={() => removeMarker(i)} />
                     </span>
                   ))}
                 </div>
               </div>
            </div>

            {/* CATEGORY DESIGNER SECTION */}
            <div className="glass-panel rounded-3xl p-8 border-violet-500/20">
               <div className="flex items-center mb-8">
                 <div className="bg-slate-600/20 p-3 rounded-2xl mr-4 text-slate-400">
                   <LayoutGrid size={32} />
                 </div>
                 <h2 className="text-2xl font-black text-white">Taxonomy Designer</h2>
               </div>
               
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                 <div className="space-y-6 bg-slate-900/30 p-6 rounded-2xl border border-violet-500/10">
                   <h3 className="text-[10px] font-black text-violet-400 uppercase tracking-widest mb-4">Add Custom Category</h3>
                   <input 
                     type="text" value={newCatName} onChange={(e) => setNewCatName(e.target.value)}
                     placeholder="e.g. Wellness" className="w-full bg-slate-800/50 border border-violet-500/10 rounded-xl px-4 py-3 outline-none"
                   />
                   <div className="grid grid-cols-5 gap-2">
                     {ICON_OPTIONS.map(icon => {
                       const IconComp = (Icons as any)[icon];
                       return (
                         <button key={icon} onClick={() => setSelectedIcon(icon)} className={`p-2.5 rounded-lg border ${selectedIcon === icon ? 'bg-violet-600 border-white shadow-lg shadow-violet-500/30' : 'bg-slate-800 border-transparent text-slate-500 hover:text-slate-300'}`}>
                           <IconComp size={16} />
                         </button>
                       );
                     })}
                   </div>
                   <div className="flex flex-wrap gap-2">
                     {COLOR_OPTIONS.map(c => <button key={c} onClick={() => setSelectedColor(c)} className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${selectedColor === c ? 'border-white ring-2 ring-violet-500/50' : 'border-transparent'}`} style={{backgroundColor: c}} />)}
                   </div>
                   <button onClick={handleAddCategory} className="w-full py-3 bg-violet-600 text-white rounded-xl font-black hover:bg-violet-500 shadow-xl transition-all active:scale-95">Create Category</button>
                 </div>

                 <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                   {categories.map(cat => {
                     const IconComp = (Icons as any)[cat.icon] || Icons.Star;
                     return (
                       <div key={cat.name} className="flex items-center justify-between p-4 bg-slate-900/40 rounded-xl border border-violet-500/10 group hover:border-violet-500/30 transition-all">
                         <div className="flex items-center">
                           <div className="w-10 h-10 rounded-xl flex items-center justify-center mr-3 shadow-inner" style={{ backgroundColor: `${cat.color}20`, color: cat.color }}>
                             <IconComp size={18} />
                           </div>
                           <span className="font-bold">{cat.name}</span>
                         </div>
                         <button onClick={() => handleDeleteCategory(cat.name)} className="text-slate-700 hover:text-rose-500 p-2 opacity-0 group-hover:opacity-100 transition-opacity"><X size={18} /></button>
                       </div>
                     );
                   })}
                 </div>
               </div>
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-5xl mx-auto px-6 mt-20 text-center pb-12 opacity-50">
        <p className="text-[10px] font-bold uppercase tracking-widest">© {new Date().getFullYear()} LifeStream Intelligence System</p>
      </footer>
    </div>
  );
};

export default App;
