
import React, { useMemo, useState } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, 
  BarChart, Bar, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line, ComposedChart, ReferenceLine, CartesianGrid, ScatterChart, Scatter,
  RadialBarChart, RadialBar, Legend
} from 'recharts';
import { LifeEvent } from '../types';
import { 
  TrendingUp, BarChart3, Activity, Heart, Zap, Globe, Trophy, AlertCircle, 
  Calendar, ChevronLeft, ChevronRight, Clock, Hash, Layers, 
  ArrowUpRight, Flame, Scale, Filter, BrainCircuit, Moon, Sun, 
  Timer, Gauge, MoveHorizontal, AlignLeft
} from 'lucide-react';

interface StatsDashboardProps {
  events: LifeEvent[];
}

const VIOLET_COLORS = ['#8b5cf6', '#a78bfa', '#c084fc', '#d8b4fe', '#7c3aed', '#6d28d9', '#4c1d95', '#2e1065'];
const HEATMAP_COLORS = ['#1e1b4b', '#312e81', '#4338ca', '#6366f1', '#818cf8', '#a5b4fc'];

type TimeRange = '7D' | '30D' | '90D' | '1Y' | 'ALL';

export const StatsDashboard: React.FC<StatsDashboardProps> = ({ events }) => {
  const [bestRank, setBestRank] = useState(0);
  const [worstRank, setWorstRank] = useState(0);
  const [timeRange, setTimeRange] = useState<TimeRange>('ALL');

  // Filter events based on selected time range
  const filteredEvents = useMemo(() => {
    const now = new Date();
    if (timeRange === 'ALL') return events;

    const cutoff = new Date();
    if (timeRange === '7D') cutoff.setDate(now.getDate() - 7);
    if (timeRange === '30D') cutoff.setDate(now.getDate() - 30);
    if (timeRange === '90D') cutoff.setDate(now.getDate() - 90);
    if (timeRange === '1Y') cutoff.setFullYear(now.getFullYear() - 1);

    return events.filter(e => new Date(e.timestamp) >= cutoff);
  }, [events, timeRange]);

  // --- BASE METRICS ---
  const dayStats = useMemo(() => {
    const days: Record<string, { score: number, count: number, titles: string[] }> = {};
    filteredEvents.forEach(e => {
      const date = new Date(e.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      if (!days[date]) days[date] = { score: 0, count: 0, titles: [] };
      days[date].score += (e.sentiment * e.significance);
      days[date].count += 1;
      days[date].titles.push(e.title);
    });
    const sortedDays = Object.entries(days)
      .sort((a, b) => b[1].score - a[1].score) // Sort desc
      .map(([date, data]) => ({ date, ...data }));
    return { sortedDays, total: filteredEvents.length };
  }, [filteredEvents]);

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredEvents.forEach(e => { counts[e.category] = (counts[e.category] || 0) + 1; });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredEvents]);

  const timelineData = useMemo(() => {
    return [...filteredEvents]
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .map(e => ({
        date: new Date(e.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        sentiment: e.sentiment * 10,
        impact: e.significance,
        intensity: Math.abs(e.sentiment) * e.significance // New metric: absolute emotional weight
      }));
  }, [filteredEvents]);

  // --- ADVANCED & QUANTUM ANALYTICS LOGIC ---
  const extendedStats = useMemo(() => {
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthsOfYear = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Arrays/Objects for accumulation
    const dowStats = new Array(7).fill(0).map(() => ({ totalSentiment: 0, totalImpact: 0, count: 0, categories: {} as Record<string, number> }));
    const hourlyStats = new Array(24).fill(0);
    const sentimentBuckets = { 'Deeply Negative': 0, 'Negative': 0, 'Neutral': 0, 'Positive': 0, 'Peak Positive': 0 };
    const catDeep = {} as Record<string, { sentimentSum: number, impactSum: number, count: number }>;
    const monthlyVol = {} as Record<string, number>;
    const monthSeasonality = new Array(12).fill(0).map(() => ({ sum: 0, count: 0 }));
    const significanceDist = new Array(11).fill(0); // 0-10
    const weekendVsWeekday = {
        weekend: { sentiment: 0, impact: 0, count: 0 },
        weekday: { sentiment: 0, impact: 0, count: 0 }
    };
    const activityHeatmap = [] as any[];
    const correlationData = [] as any[]; // Word count vs Sentiment
    const lifeVelocity = {} as Record<string, number>; // Week key -> count
    
    let cumulativeImpact = 0;
    const cumulativeData = [] as any[];
    let prevSentiment = 0;
    const volatilityData = [] as any[];
    const wordMap = {} as Record<string, number>;
    const stopWords = new Set(['the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'and', 'my', 'is', 'was', 'this', 'that', 'it', 'i', 'me', 'so', 'up', 'out']);

    const sortedForCalcs = [...filteredEvents].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    // SMA Calculation Prep
    const dailySentiments: {date: number, val: number}[] = [];

    sortedForCalcs.forEach((e, idx) => {
      const dateObj = new Date(e.timestamp);
      
      // Weekly & Category Rhythm
      const dayIdx = dateObj.getDay();
      dowStats[dayIdx].totalSentiment += e.sentiment;
      dowStats[dayIdx].totalImpact += e.significance;
      dowStats[dayIdx].count++;
      dowStats[dayIdx].categories[e.category] = (dowStats[dayIdx].categories[e.category] || 0) + 1;

      // Hourly
      const hour = dateObj.getHours();
      hourlyStats[hour]++;
      activityHeatmap.push({
          hour: hour,
          day: dayIdx,
          z: e.significance * 10 // Size bubble by significance
      });

      // Monthly Seasonality
      const monthIdx = dateObj.getMonth();
      monthSeasonality[monthIdx].sum += e.sentiment;
      monthSeasonality[monthIdx].count++;

      // Significance Dist
      significanceDist[Math.round(e.significance)]++;

      // Weekend vs Weekday
      const isWeekend = dayIdx === 0 || dayIdx === 6;
      const targetGroup = isWeekend ? weekendVsWeekday.weekend : weekendVsWeekday.weekday;
      targetGroup.sentiment += e.sentiment;
      targetGroup.impact += e.significance;
      targetGroup.count++;

      // Sentiment Hist
      if (e.sentiment < -0.6) sentimentBuckets['Deeply Negative']++;
      else if (e.sentiment < -0.2) sentimentBuckets['Negative']++;
      else if (e.sentiment < 0.2) sentimentBuckets['Neutral']++;
      else if (e.sentiment < 0.6) sentimentBuckets['Positive']++;
      else sentimentBuckets['Peak Positive']++;

      // Category Deep
      if (!catDeep[e.category]) catDeep[e.category] = { sentimentSum: 0, impactSum: 0, count: 0 };
      catDeep[e.category].sentimentSum += e.sentiment;
      catDeep[e.category].impactSum += e.significance;
      catDeep[e.category].count++;

      // Cumulative
      cumulativeImpact += (e.significance * (e.sentiment >= 0 ? 1 : -0.5));
      cumulativeData.push({ date: dateObj.toLocaleDateString(), value: cumulativeImpact });

      // Volatility
      if (idx > 0) {
        const change = Math.abs(e.sentiment - prevSentiment);
        volatilityData.push({ date: dateObj.toLocaleDateString(), volatility: change });
      }
      prevSentiment = e.sentiment;

      // Monthly Volume
      const monthKey = dateObj.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      monthlyVol[monthKey] = (monthlyVol[monthKey] || 0) + 1;

      // Velocity (Weekly buckets)
      const weekStart = new Date(dateObj);
      weekStart.setDate(dateObj.getDate() - dateObj.getDay());
      const weekKey = weekStart.toLocaleDateString();
      lifeVelocity[weekKey] = (lifeVelocity[weekKey] || 0) + 1;

      // Correlation (Word count vs Sentiment)
      const wordCount = e.description.split(/\s+/).length;
      correlationData.push({ x: e.sentiment, y: wordCount, z: 1 });

      // Daily Sentiment for SMA
      dailySentiments.push({ date: dateObj.getTime(), val: e.sentiment });

      // Keywords
      const words = e.title.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
      words.forEach(w => {
        if (w.length > 2 && !stopWords.has(w)) wordMap[w] = (wordMap[w] || 0) + 1;
      });
    });

    // Formatting 1: Radar
    const radarData = daysOfWeek.map((day, i) => {
        const count = dowStats[i].count || 1;
        const normalizedSentiment = (((dowStats[i].totalSentiment / count) + 1) / 2) * 100;
        const normalizedImpact = (dowStats[i].totalImpact / count) * 10;
        return { subject: day, Sentiment: normalizedSentiment, Impact: normalizedImpact, fullMark: 100 };
    });

    // Formatting 2: Hourly (Bar)
    const hourlyData = hourlyStats.map((count, hour) => ({ hour: `${hour}:00`, count }));

    // Formatting: Hourly (Radial) - 10 Chart #2
    const radialClockData = hourlyStats.map((count, hour) => ({
        name: `${hour}:00`,
        count: count,
        fill: VIOLET_COLORS[hour % VIOLET_COLORS.length]
    }));

    // Formatting 3: Histogram
    const histData = Object.entries(sentimentBuckets).map(([name, count]) => ({ name, count }));

    // Formatting 4 & 5: Category
    const catAdvancedData = Object.entries(catDeep)
      .map(([name, data]) => ({
        name,
        avgSentiment: (data.sentimentSum / data.count).toFixed(2),
        avgImpact: (data.impactSum / data.count).toFixed(1),
        count: data.count
      }))
      .sort((a, b) => parseFloat(b.avgImpact) - parseFloat(a.avgImpact));
    
    // Formatting: Satisfaction Drivers - 10 Chart #5
    const satisfactionData = [...catAdvancedData].sort((a, b) => parseFloat(b.avgSentiment) - parseFloat(a.avgSentiment));

    // Formatting: Category Rhythm - 10 Chart #10
    const categoryRhythmData = daysOfWeek.map((day, i) => {
        const obj: any = { day };
        const cats = dowStats[i].categories;
        Object.keys(cats).forEach(c => { obj[c] = cats[c]; });
        return obj;
    });

    // Formatting: Monthly Seasonality - 10 Chart #6
    const seasonalityData = monthSeasonality.map((d, i) => ({
        month: monthsOfYear[i],
        avgSentiment: d.count > 0 ? (d.sum / d.count).toFixed(2) : 0
    }));

    // Formatting: Moving Averages - 10 Chart #1
    // Simple naive SMA implementation on the time series
    const smaData = dailySentiments.map((item, index, arr) => {
        // 7 Day SMA
        let sum7 = 0; let count7 = 0;
        for (let i = Math.max(0, index - 6); i <= index; i++) { sum7 += arr[i].val; count7++; }
        // 30 Day SMA
        let sum30 = 0; let count30 = 0;
        for (let i = Math.max(0, index - 29); i <= index; i++) { sum30 += arr[i].val; count30++; }
        
        return {
            date: new Date(item.date).toLocaleDateString(),
            raw: item.val,
            sma7: sum7 / count7,
            sma30: sum30 / count30
        };
    });

    // Formatting: Weekend vs Weekday - 10 Chart #3
    const lifestyleData = [
        { name: 'Weekday', 
          Sentiment: weekendVsWeekday.weekday.count ? (weekendVsWeekday.weekday.sentiment / weekendVsWeekday.weekday.count) : 0,
          Impact: weekendVsWeekday.weekday.count ? (weekendVsWeekday.weekday.impact / weekendVsWeekday.weekday.count) : 0 
        },
        { name: 'Weekend', 
          Sentiment: weekendVsWeekday.weekend.count ? (weekendVsWeekday.weekend.sentiment / weekendVsWeekday.weekend.count) : 0,
          Impact: weekendVsWeekday.weekend.count ? (weekendVsWeekday.weekend.impact / weekendVsWeekday.weekend.count) : 0 
        }
    ];

    // Formatting: Significance Dist - 10 Chart #4
    const sigDistData = significanceDist.map((count, score) => ({ score, count })).slice(1); // 1-10

    // Formatting: Velocity - 10 Chart #9
    const velocityChartData = Object.entries(lifeVelocity).map(([date, count]) => ({ date, count }));

    // Formatting 8: Monthly
    const monthlyData = Object.entries(monthlyVol).map(([name, count]) => ({ name, count }));

    // Formatting 9: Keywords
    const keywordData = Object.entries(wordMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    return { 
        radarData, hourlyData, radialClockData, histData, catAdvancedData, satisfactionData, 
        cumulativeData, volatilityData, monthlyData, keywordData, smaData, 
        lifestyleData, sigDistData, seasonalityData, activityHeatmap, 
        categoryRhythmData, velocityChartData, correlationData
    };
  }, [filteredEvents]);

  // Streak Calculation
  const streakStats = useMemo(() => {
    if (events.length === 0) return { current: 0, max: 0 };
    const uniqueDates = Array.from(new Set(events.map(e => new Date(e.timestamp).toDateString())))
        .map(d => new Date(d).getTime())
        .sort((a, b) => a - b);

    if (uniqueDates.length === 0) return { current: 0, max: 0 };
    let maxStreak = 1;
    let currentStreak = 1;
    let tempStreak = 1;
    for (let i = 1; i < uniqueDates.length; i++) {
        const diff = (uniqueDates[i] - uniqueDates[i-1]) / (1000 * 60 * 60 * 24);
        if (diff <= 1.5) tempStreak++;
        else { maxStreak = Math.max(maxStreak, tempStreak); tempStreak = 1; }
    }
    maxStreak = Math.max(maxStreak, tempStreak);
    const lastLog = uniqueDates[uniqueDates.length - 1];
    const today = new Date().setHours(0,0,0,0);
    const lastLogDate = new Date(lastLog).setHours(0,0,0,0);
    const daysSinceLastLog = (today - lastLogDate) / (1000 * 60 * 60 * 24);
    const activeCurrentStreak = daysSinceLastLog <= 1 ? tempStreak : 0;
    return { current: activeCurrentStreak, max: maxStreak };
  }, [events]);

  if (events.length === 0) {
    return (
      <div className="glass-panel rounded-[2.5rem] p-8 sm:p-16 flex flex-col items-center justify-center text-center animate-in fade-in duration-700">
        <div className="w-20 h-20 sm:w-24 sm:h-24 bg-violet-600/10 rounded-full flex items-center justify-center mb-6 text-violet-500">
          <BarChart3 size={40} className="sm:w-12 sm:h-12" />
        </div>
        <h3 className="text-xl sm:text-2xl font-black text-white">System Standby</h3>
        <p className="text-slate-500 max-w-xs mt-3 font-medium text-sm sm:text-base">Capture your first memories to initialize intelligence streaming.</p>
      </div>
    );
  }

  const daysCount = dayStats.sortedDays.length;
  const safeBestRank = Math.min(bestRank, Math.max(0, daysCount - 1));
  const safeWorstRank = Math.min(worstRank, Math.max(0, daysCount - 1));
  const bestDay = daysCount > 0 ? dayStats.sortedDays[safeBestRank] : null;
  const worstDay = daysCount > 0 ? dayStats.sortedDays[daysCount - 1 - safeWorstRank] : null;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1c1233] border border-violet-500/30 p-4 rounded-xl shadow-2xl backdrop-blur-md z-50">
          <p className="text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider border-b border-white/10 pb-2">{label}</p>
          {payload.map((p: any, i: number) => (
            <div key={i} className="flex items-center justify-between gap-4 text-xs font-mono mb-1 last:mb-0">
               <span style={{ color: p.color || p.fill }}>{p.name}:</span>
               <span className="text-white font-bold">{typeof p.value === 'number' ? p.value.toFixed(2) : p.value}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 mb-12 animate-in fade-in duration-700">
      
      {/* --- HEADER & FILTERS --- */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-900/30 p-2 rounded-2xl border border-violet-500/10">
        <div className="flex items-center space-x-2 px-2">
            <Filter size={16} className="text-violet-400" />
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Time Horizon</span>
        </div>
        <div className="flex bg-slate-950/50 p-1 rounded-xl">
            {(['7D', '30D', '90D', '1Y', 'ALL'] as TimeRange[]).map((range) => (
                <button
                    key={range}
                    onClick={() => { setTimeRange(range); setBestRank(0); setWorstRank(0); }}
                    className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all ${timeRange === range ? 'bg-violet-600 text-white shadow-lg' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
                >
                    {range}
                </button>
            ))}
        </div>
      </div>

      {/* --- SECTION 1: KEY METRICS --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {/* Metrics Cards (Total, Best Day, Worst Day) */}
        <div className="glass-panel rounded-[2rem] p-6 sm:p-8 border-violet-500/20 bg-gradient-to-br from-violet-600/5 to-transparent relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Zap size={80} />
          </div>
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-violet-600/20 p-2 rounded-xl text-violet-400">
              <Calendar size={20} />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Period Volume</span>
          </div>
          <h4 className="text-4xl sm:text-5xl font-black text-white mb-1">{dayStats.total}</h4>
          <p className="text-xs text-violet-400 font-bold uppercase tracking-tighter">Memories in Range</p>
        </div>

        {/* Best Day */}
        <div className="glass-panel rounded-[2rem] p-6 sm:p-8 border-emerald-500/20 bg-gradient-to-br from-emerald-600/5 to-transparent relative overflow-hidden group flex flex-col justify-between">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity text-emerald-500">
            <Trophy size={80} />
          </div>
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-emerald-600/20 p-2 rounded-xl text-emerald-400">
                <Trophy size={20} />
              </div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Peak Performance</span>
            </div>
            <h4 className="text-lg sm:text-xl font-black text-white mb-2 truncate">{bestDay?.date || 'N/A'}</h4>
            <div className="space-y-1 min-h-[2.5em]">
               {bestDay?.titles.slice(0, 2).map((t, i) => (
                  <p key={i} className="text-[10px] text-emerald-400 font-black uppercase truncate opacity-90">{t}</p>
               ))}
               {(bestDay?.titles.length || 0) > 2 && (
                  <p className="text-[9px] text-emerald-500/60 font-bold">+{bestDay!.titles.length - 2} more events</p>
               )}
               {!bestDay && <p className="text-[10px] text-emerald-400/50 font-black uppercase">No Data</p>}
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="text-[10px] font-bold text-slate-500">
              Score: <span className="text-emerald-400 ml-1">+{bestDay?.score.toFixed(1)}</span>
            </div>
            <div className="flex items-center space-x-2 z-10 bg-slate-900/40 rounded-lg p-0.5">
               <button onClick={() => setBestRank(prev => Math.max(0, prev - 1))} disabled={safeBestRank === 0} className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-md disabled:opacity-30 transition-colors"><ChevronLeft size={14} /></button>
               <span className="text-[9px] font-black text-slate-500 w-10 text-center tracking-tighter">
                  #{safeBestRank + 1} <span className="opacity-40">/ {daysCount}</span>
               </span>
               <button onClick={() => setBestRank(prev => Math.min(daysCount - 1, prev + 1))} disabled={safeBestRank >= daysCount - 1} className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-md disabled:opacity-30 transition-colors"><ChevronRight size={14} /></button>
            </div>
          </div>
        </div>

        {/* Worst Day */}
        <div className="glass-panel rounded-[2rem] p-6 sm:p-8 border-rose-500/20 bg-gradient-to-br from-rose-600/5 to-transparent relative overflow-hidden group flex flex-col justify-between">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity text-rose-500">
            <AlertCircle size={80} />
          </div>
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-rose-600/20 p-2 rounded-xl text-rose-400">
                <AlertCircle size={20} />
              </div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Growth Opportunity</span>
            </div>
            <h4 className="text-lg sm:text-xl font-black text-white mb-2 truncate">{worstDay?.date || 'N/A'}</h4>
            <div className="space-y-1 min-h-[2.5em]">
               {worstDay?.titles.slice(0, 2).map((t, i) => (
                  <p key={i} className="text-[10px] text-rose-400 font-black uppercase truncate opacity-90">{t}</p>
               ))}
               {(worstDay?.titles.length || 0) > 2 && (
                  <p className="text-[9px] text-rose-500/60 font-bold">+{worstDay!.titles.length - 2} more events</p>
               )}
               {!worstDay && <p className="text-[10px] text-rose-400/50 font-black uppercase">No Data</p>}
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="text-[10px] font-bold text-slate-500">
              Score: <span className="text-rose-400 ml-1">{worstDay?.score.toFixed(1)}</span>
            </div>
            <div className="flex items-center space-x-2 z-10 bg-slate-900/40 rounded-lg p-0.5">
               <button onClick={() => setWorstRank(prev => Math.max(0, prev - 1))} disabled={safeWorstRank === 0} className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-md disabled:opacity-30 transition-colors"><ChevronLeft size={14} /></button>
               <span className="text-[9px] font-black text-slate-500 w-10 text-center tracking-tighter">
                  #{safeWorstRank + 1} <span className="opacity-40">/ {daysCount}</span>
               </span>
               <button onClick={() => setWorstRank(prev => Math.min(daysCount - 1, prev + 1))} disabled={safeWorstRank >= daysCount - 1} className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-md disabled:opacity-30 transition-colors"><ChevronRight size={14} /></button>
            </div>
          </div>
        </div>
      </div>

      {/* --- SECTION 2: BASIC VIZ --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* Focus Clusters */}
        <div className="glass-panel rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 flex flex-col h-full border border-violet-500/10">
          <div className="flex flex-row items-center justify-between mb-6">
            <h3 className="text-lg sm:text-xl font-black text-white flex items-center">
              <Activity className="mr-3 text-violet-500" size={20} /> Focus Clusters
            </h3>
            <div className="hidden sm:block text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-950/30 px-3 py-1 rounded-full border border-white/5">
              Categorical Distribution
            </div>
          </div>
          
          <div className="flex-grow relative min-h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={categoryData} 
                  cx="50%" 
                  cy="50%" 
                  innerRadius="60%" 
                  outerRadius="80%" 
                  paddingAngle={5} 
                  dataKey="value" 
                  stroke="none"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={VIOLET_COLORS[index % VIOLET_COLORS.length]} className="outline-none stroke-slate-900 stroke-2"/>
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
               <div className="flex flex-col items-center justify-center bg-slate-900/80 w-24 h-24 rounded-full backdrop-blur-sm border border-white/5">
                  <span className="text-2xl font-black text-white leading-none">{dayStats.total}</span>
                  <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-1">Events</span>
               </div>
            </div>
          </div>
        </div>

        {/* Momentum Vectors */}
        <div className="glass-panel rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 flex flex-col h-full border border-violet-500/10">
          <div className="flex flex-row items-center justify-between mb-6">
            <h3 className="text-lg sm:text-xl font-black text-white flex items-center">
              <TrendingUp className="mr-3 text-emerald-400" size={20} /> Momentum Vectors
            </h3>
             <div className="hidden sm:block text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-950/30 px-3 py-1 rounded-full border border-white/5">
              Sentiment Flow
            </div>
          </div>

          <div className="flex-grow min-h-[280px] bg-slate-950/30 rounded-3xl p-2 border border-white/5 relative">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSentiment" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorImpact" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" hide />
                <YAxis hide domain={[-12, 12]} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }} />
                <Area type="monotone" dataKey="sentiment" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSentiment)" />
                <Area type="monotone" dataKey="impact" stroke="#8b5cf6" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorImpact)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* --- SECTION 3: DEEP SPECTRUM ANALYTICS --- */}
      <div className="pt-8 border-t border-violet-500/20">
        <h3 className="text-2xl font-black text-white mb-8 flex items-center">
          <Globe className="mr-3 text-violet-400" /> Deep Spectrum Analytics
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* 1. Weekly Bio-Rhythm */}
          <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-2">
            <div className="flex justify-between items-start mb-4">
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center"><Calendar size={14} className="mr-2"/> Rhythm</h4>
              <span className="text-[9px] bg-slate-800 px-2 py-1 rounded text-slate-500">Sentiment vs Impact</span>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={extendedStats.radarData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name="Avg Sentiment" dataKey="Sentiment" stroke="#10b981" strokeWidth={2} fill="#10b981" fillOpacity={0.2} />
                  <Radar name="Avg Impact" dataKey="Impact" stroke="#8b5cf6" strokeWidth={2} fill="#8b5cf6" fillOpacity={0.2} />
                  <Tooltip content={<CustomTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 2. Temporal Distribution */}
          <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-2">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Clock size={14} className="mr-2"/> Temporal Density</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={extendedStats.hourlyData}>
                  <XAxis dataKey="hour" tick={{ fontSize: 9, fill: '#64748b' }} interval={3} />
                  <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(139, 92, 246, 0.1)'}} />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 3. Emotional Spectrum */}
          <div className="glass-panel p-6 rounded-3xl col-span-1">
             <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Heart size={14} className="mr-2"/> Emotional Spectrum</h4>
             <div className="h-40">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={extendedStats.histData} layout="vertical">
                   <XAxis type="number" hide />
                   <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 9, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                   <Tooltip content={<CustomTooltip />} />
                   <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} barSize={12}>
                    {extendedStats.histData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.name.includes('Negative') ? '#f43f5e' : entry.name.includes('Neutral') ? '#94a3b8' : '#10b981'} />
                    ))}
                   </Bar>
                 </BarChart>
               </ResponsiveContainer>
             </div>
          </div>

           {/* 4. Category Resonance */}
           <div className="glass-panel p-6 rounded-3xl col-span-1">
             <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Zap size={14} className="mr-2"/> High Impact Areas</h4>
             <div className="h-40">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={extendedStats.catAdvancedData.slice(0, 5)} layout="vertical">
                   <XAxis type="number" domain={[0, 10]} hide />
                   <YAxis type="category" dataKey="name" width={70} tick={{ fontSize: 9, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                   <Tooltip content={<CustomTooltip />} />
                   <Bar dataKey="avgImpact" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={12} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
          </div>

          {/* 5. Category Polarity (Multi) */}
          <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-2">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Scale size={14} className="mr-2"/> Polarity vs Impact</h4>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={extendedStats.catAdvancedData.slice(0, 8)}>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine y={0} stroke="#334155" />
                  <Bar dataKey="avgSentiment" fill="#8b5cf6" barSize={16} radius={[4, 4, 0, 0]}>
                    {extendedStats.catAdvancedData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={parseFloat(entry.avgSentiment) > 0 ? '#8b5cf6' : '#ec4899'} />
                    ))}
                  </Bar>
                  <Line type="monotone" dataKey="avgImpact" stroke="#f59e0b" strokeWidth={2} dot={false} strokeDasharray="3 3" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 6. Cumulative Life Force */}
          <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-2">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><ArrowUpRight size={14} className="mr-2"/> Net Life Force</h4>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={extendedStats.cumulativeData}>
                  <defs>
                    <linearGradient id="colorCum" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCum)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 7. Narrative Volatility */}
          <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-2">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Activity size={14} className="mr-2"/> Mood Volatility</h4>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={extendedStats.volatilityData}>
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="basis" dataKey="volatility" stroke="#ef4444" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 8. Monthly Velocity */}
          <div className="glass-panel p-6 rounded-3xl col-span-1">
             <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Layers size={14} className="mr-2"/> Velocity</h4>
             <div className="h-40">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={extendedStats.monthlyData.slice(-6)}>
                   <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                   <Tooltip content={<CustomTooltip />} />
                   <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
          </div>

           {/* 9. Keyword Frequency */}
           <div className="glass-panel p-6 rounded-3xl col-span-1">
             <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Hash size={14} className="mr-2"/> Themes</h4>
             <div className="h-40">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={extendedStats.keywordData} layout="vertical">
                   <XAxis type="number" hide />
                   <YAxis type="category" dataKey="name" width={60} tick={{ fontSize: 9, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                   <Tooltip content={<CustomTooltip />} />
                   <Bar dataKey="count" fill="#ec4899" radius={[0, 4, 4, 0]} barSize={12} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
          </div>
          
          {/* 10. Consistency Streak */}
          <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-4 bg-gradient-to-r from-violet-900/40 to-slate-900/40 flex flex-row items-center justify-around border border-violet-500/20">
             <div className="flex items-center space-x-4">
                <div className="p-3 bg-orange-500/10 text-orange-500 rounded-full">
                  <Flame size={24} />
                </div>
                <div>
                  <div className="text-3xl font-black text-white">{streakStats.current} Days</div>
                  <div className="text-[10px] uppercase font-bold text-slate-500">Active Streak</div>
                </div>
             </div>
             <div className="h-10 w-px bg-slate-700/50"></div>
             <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-500/10 text-blue-500 rounded-full">
                  <Trophy size={24} />
                </div>
                <div>
                  <div className="text-3xl font-black text-white">{streakStats.max} Days</div>
                  <div className="text-[10px] uppercase font-bold text-slate-500">All-Time Record</div>
                </div>
             </div>
          </div>

        </div>
      </div>

      {/* --- SECTION 4: QUANTUM INSIGHTS (NEW 10 CHARTS) --- */}
      <div className="pt-8 border-t border-violet-500/20">
        <h3 className="text-2xl font-black text-white mb-8 flex items-center">
          <BrainCircuit className="mr-3 text-fuchsia-400" /> Quantum Insights
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

            {/* 1. Trend Convergence (SMA) */}
            <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-2">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><TrendingUp size={14} className="mr-2"/> Trend Convergence (7D vs 30D)</h4>
                <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={extendedStats.smaData}>
                            <XAxis dataKey="date" hide />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            <Line type="monotone" dataKey="raw" stroke="#94a3b8" dot={false} strokeOpacity={0.3} strokeWidth={1} name="Daily" />
                            <Line type="basis" dataKey="sma7" stroke="#10b981" strokeWidth={2} dot={false} name="7-Day Avg" />
                            <Line type="basis" dataKey="sma30" stroke="#8b5cf6" strokeWidth={2} dot={false} name="30-Day Avg" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 2. Circadian Rhythm (Radial Clock) */}
            <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-1">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Timer size={14} className="mr-2"/> Circadian Rhythm</h4>
                <div className="h-56 relative">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadialBarChart innerRadius="20%" outerRadius="100%" data={extendedStats.radialClockData} startAngle={90} endAngle={-270}>
                            <RadialBar background dataKey="count" cornerRadius={10} />
                            <Tooltip content={<CustomTooltip />} />
                        </RadialBarChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <Clock size={20} className="text-slate-600" />
                    </div>
                </div>
            </div>

            {/* 3. Lifestyle Balance (Weekend vs Weekday) */}
            <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-1">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Scale size={14} className="mr-2"/> Lifestyle Balance</h4>
                <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={extendedStats.lifestyleData}>
                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{fontSize: '10px'}} />
                            <Bar dataKey="Sentiment" fill="#10b981" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="Impact" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 4. Impact Distribution (Histogram) */}
            <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-2">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Gauge size={14} className="mr-2"/> Impact Distribution (1-10)</h4>
                <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={extendedStats.sigDistData}>
                            <XAxis dataKey="score" tick={{ fontSize: 10, fill: '#64748b' }} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} >
                                {extendedStats.sigDistData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fillOpacity={(index + 1) / 10} fill="#f59e0b" />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 5. Satisfaction Drivers (Ranked Bar) */}
            <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-2">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Heart size={14} className="mr-2"/> Satisfaction Drivers</h4>
                <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={extendedStats.satisfactionData.slice(0, 7)} layout="vertical">
                            <XAxis type="number" hide />
                            <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 9, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="avgSentiment" radius={[0, 4, 4, 0]} barSize={15}>
                                {extendedStats.satisfactionData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={parseFloat(entry.avgSentiment) > 0 ? '#10b981' : '#f43f5e'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 6. Annual Cycles (Seasonality) */}
            <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-2">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Sun size={14} className="mr-2"/> Monthly Seasonality</h4>
                <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={extendedStats.seasonalityData}>
                            <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <ReferenceLine y={0} stroke="#334155" />
                            <Area type="monotone" dataKey="avgSentiment" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.2} strokeWidth={2} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 7. Activity Heatmap (Scatter) */}
            <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-1">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><MoveHorizontal size={14} className="mr-2"/> Activity Heatmap</h4>
                <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ top: 10, right: 0, bottom: 0, left: -20 }}>
                            <XAxis type="number" dataKey="hour" domain={[0, 23]} tickCount={6} tick={{fontSize: 9, fill: '#64748b'}} />
                            <YAxis type="number" dataKey="day" domain={[0, 6]} tickCount={7} tick={{fontSize: 9, fill: '#64748b'}} />
                            <Tooltip content={<CustomTooltip />} />
                            <Scatter data={extendedStats.activityHeatmap} fill="#8884d8">
                                {extendedStats.activityHeatmap.map((entry: any, index: number) => (
                                    <Cell key={`cell-${index}`} fill={HEATMAP_COLORS[entry.day % HEATMAP_COLORS.length]} />
                                ))}
                            </Scatter>
                        </ScatterChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 8. Expressive Correlation (Word Count vs Sentiment) */}
            <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-1">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><AlignLeft size={14} className="mr-2"/> Expression vs Mood</h4>
                <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart>
                             <XAxis type="number" dataKey="x" name="Sentiment" domain={[-1, 1]} tick={{fontSize: 9}} />
                             <YAxis type="number" dataKey="y" name="Word Count" tick={{fontSize: 9}} />
                             <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
                             <Scatter data={extendedStats.correlationData} fill="#ec4899" fillOpacity={0.6} />
                        </ScatterChart>
                    </ResponsiveContainer>
                </div>
            </div>

             {/* 9. Life Velocity (Events per Week) */}
             <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-2">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Activity size={14} className="mr-2"/> Life Velocity (Events/Week)</h4>
                <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={extendedStats.velocityChartData}>
                            <XAxis dataKey="date" hide />
                            <Tooltip content={<CustomTooltip />} />
                            <Line type="stepAfter" dataKey="count" stroke="#f43f5e" strokeWidth={2} dot={false} fill="url(#colorVelocity)" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 10. Category Rhythm (Stacked Bar) */}
            <div className="glass-panel p-6 rounded-3xl col-span-1 lg:col-span-2">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center"><Layers size={14} className="mr-2"/> Category Rhythm</h4>
                <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={extendedStats.categoryRhythmData}>
                            <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="Career" stackId="a" fill="#3b82f6" />
                            <Bar dataKey="Health" stackId="a" fill="#ef4444" />
                            <Bar dataKey="Social" stackId="a" fill="#a855f7" />
                            <Bar dataKey="Finance" stackId="a" fill="#22c55e" />
                            <Bar dataKey="Family" stackId="a" fill="#f43f5e" />
                            <Bar dataKey="Life" stackId="a" fill="#94a3b8" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};
