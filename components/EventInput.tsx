
import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, Loader2, Mic, MicOff, Check, X, Info, Paperclip, Image as ImageIcon, FileText, Music, Heart, Zap } from 'lucide-react';
import { analyzeLifeEvent, FilePart } from '../services/geminiService';
import { LifeEvent, AIAnalysisResponse } from '../types';
import * as Icons from 'lucide-react';

interface EventInputProps {
  onAddEvent: (event: LifeEvent) => void;
  categories: { name: string; icon: string; color: string }[];
  userContext: string;
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export const EventInput: React.FC<EventInputProps> = ({ onAddEvent, categories, userContext }) => {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [pendingAnalysis, setPendingAnalysis] = useState<AIAnalysisResponse | null>(null);
  const [selectedFile, setSelectedFile] = useState<{data: string, type: string, name: string} | null>(null);
  
  const recognitionRef = useRef<any>(null);
  const inputAtStartRef = useRef<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'pl-PL';

      recognitionRef.current.onresult = (event: any) => {
        let sessionTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          sessionTranscript += event.results[i][0].transcript;
        }
        const base = inputAtStartRef.current;
        const separator = base.length > 0 && !base.endsWith(' ') ? ' ' : '';
        setInput(base + separator + sessionTranscript);
      };

      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
    return () => recognitionRef.current?.stop();
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) return alert("Rozpoznawanie mowy nie jest wspierane.");
    if (isListening) recognitionRef.current.stop();
    else {
      inputAtStartRef.current = input;
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      setSelectedFile({
        data: base64,
        type: file.type,
        name: file.name
      });
    };
    reader.readAsDataURL(file);
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !selectedFile) || isProcessing) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    setIsProcessing(true);
    try {
      const categoryNames = categories.map(c => c.name);
      
      let filePart: FilePart | undefined = undefined;
      if (selectedFile) {
        filePart = {
          inlineData: {
            data: selectedFile.data,
            mimeType: selectedFile.type
          }
        };
      }

      const analysis = await analyzeLifeEvent(input, categoryNames, userContext, filePart);
      setPendingAnalysis(analysis);
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("Wystąpił błąd analizy multimodalnej.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirm = () => {
    if (!pendingAnalysis) return;
    const newEvent: LifeEvent = {
      id: crypto.randomUUID(),
      timestamp: pendingAnalysis.date,
      title: pendingAnalysis.title,
      description: pendingAnalysis.summary,
      category: pendingAnalysis.category,
      sentiment: pendingAnalysis.sentiment,
      significance: pendingAnalysis.significance,
      originalInput: input
    };
    onAddEvent(newEvent);
    setPendingAnalysis(null);
    setInput('');
    clearFile();
  };

  const handleDiscard = () => setPendingAnalysis(null);

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return <ImageIcon size={16} />;
    if (mimeType.startsWith('audio/')) return <Music size={16} />;
    return <FileText size={16} />;
  };

  if (pendingAnalysis) {
    const category = categories.find(c => c.name === pendingAnalysis.category) || categories[categories.length - 1];
    const IconComp = (Icons as any)[category.icon] || Icons.Star;
    
    // Sentiment Visuals
    const sentiment = pendingAnalysis.sentiment;
    const sentimentLabel = sentiment > 0.3 ? 'Pozytywne' : sentiment < -0.3 ? 'Negatywne' : 'Neutralne';
    const sentimentColor = sentiment > 0.3 ? 'text-emerald-400' : sentiment < -0.3 ? 'text-rose-400' : 'text-slate-400';
    const sentimentBg = sentiment > 0.3 ? 'bg-emerald-500/10' : sentiment < -0.3 ? 'bg-rose-500/10' : 'bg-slate-500/10';
    
    // Normalize sentiment for a progress bar (from -1..1 to 0..100)
    const sentimentProgress = ((sentiment + 1) / 2) * 100;

    return (
      <div className="glass-panel rounded-3xl p-5 md:p-8 border-2 border-violet-500/30 mb-8 animate-in zoom-in-95 duration-500 shadow-2xl">
        <div className="flex items-center space-x-3 mb-6 text-violet-400">
          <Sparkles size={20} className="animate-pulse" />
          <h2 className="text-sm md:text-xl font-black uppercase tracking-widest">Wgląd Multimodalny</h2>
        </div>
        
        <div className="space-y-6 mb-8">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
            <div className="w-full sm:w-auto">
              <p className="text-[9px] font-black text-violet-500 uppercase tracking-widest mb-1">Analiza Pliku & Kontekstu</p>
              <h3 className="text-xl md:text-3xl font-black text-white leading-tight break-words">{pendingAnalysis.title}</h3>
            </div>
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl text-[10px] font-black bg-violet-500/10 border border-violet-500/20" style={{ color: category.color }}>
              <IconComp size={14} />
              <span>{pendingAnalysis.category}</span>
            </div>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-2xl border border-violet-500/10 relative overflow-hidden">
             <div className="absolute top-0 left-0 w-1 h-full bg-violet-500"></div>
             <p className="text-sm md:text-lg text-slate-200 leading-relaxed italic">"{pendingAnalysis.summary}"</p>
          </div>

          {/* New Sentiment & Impact Visualization */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className={`p-4 rounded-2xl border border-violet-500/5 ${sentimentBg} relative group`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <Heart size={12} className={sentimentColor} />
                  <span>Sentyment</span>
                </div>
                <span className={`text-[10px] font-black uppercase ${sentimentColor}`}>{sentimentLabel}</span>
              </div>
              
              {/* Interactive Sentiment Slider */}
              <div className="relative h-6 w-full flex items-center cursor-pointer">
                <div className="absolute inset-x-0 h-2 bg-slate-800 rounded-full overflow-hidden">
                   <div 
                    className={`h-full transition-all duration-75 ease-out ${sentimentColor.replace('text-', 'bg-')}`}
                    style={{ width: `${sentimentProgress}%` }}
                  />
                </div>
                 {/* Center Tick */}
                 <div className="absolute left-1/2 top-1.5 bottom-1.5 w-0.5 bg-slate-600/50 z-0 pointer-events-none"></div>

                 {/* Visual Thumb */}
                 <div 
                    className="absolute h-4 w-4 bg-white rounded-full shadow-[0_0_10px_rgba(0,0,0,0.5)] border-2 border-slate-800 pointer-events-none transition-all duration-75 ease-out z-10"
                    style={{ left: `calc(${sentimentProgress}% - 8px)` }}
                  />

                <input 
                  type="range" 
                  min="-1" 
                  max="1" 
                  step="0.05"
                  value={pendingAnalysis.sentiment}
                  onChange={(e) => setPendingAnalysis({...pendingAnalysis, sentiment: parseFloat(e.target.value)})}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                />
              </div>

              <div className="flex justify-between text-[8px] font-bold text-slate-600 mt-1">
                <span>NEGATYWNY (-1)</span>
                <span className={`${sentimentColor}`}>{sentiment.toFixed(2)}</span>
                <span>POZYTYWNY (1)</span>
              </div>
              
              <div className="absolute bottom-1 left-0 right-0 text-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                 <span className="text-[8px] font-bold text-slate-500/60 uppercase tracking-widest">(Dostosuj suwakiem)</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-violet-500/5 bg-slate-900/40 relative group">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <Zap size={12} className="text-violet-400" />
                  <span>Znaczenie</span>
                </div>
                <span className="text-[10px] font-black uppercase text-violet-400">Level {pendingAnalysis.significance}</span>
              </div>
              
              {/* Interactive Slider Area */}
              <div className="relative h-4 w-full flex items-center cursor-pointer">
                  {/* Visual Bars Background */}
                  <div className="absolute inset-0 flex space-x-1 pointer-events-none">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div 
                        key={i} 
                        className={`h-2 flex-1 rounded-full transition-all duration-300 ${i < pendingAnalysis.significance ? 'bg-violet-500 shadow-sm shadow-violet-500/20' : 'bg-slate-800'}`}
                      />
                    ))}
                  </div>
                  
                  {/* Invisible Range Input */}
                  <input 
                      type="range" 
                      min="1" 
                      max="10" 
                      step="1"
                      value={pendingAnalysis.significance}
                      onChange={(e) => setPendingAnalysis({...pendingAnalysis, significance: parseInt(e.target.value)})}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      title="Przesuń, aby zmienić znaczenie"
                  />
              </div>

              <div className="mt-2 text-[8px] font-bold text-slate-600 uppercase tracking-widest flex justify-between">
                <span>(Dostosuj suwakiem)</span>
                <span>{pendingAnalysis.significance <= 3 ? 'Rutyna' : pendingAnalysis.significance <= 7 ? 'Istotne' : 'Przełomowe'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={handleDiscard} className="flex-1 py-3.5 bg-slate-800 text-slate-400 rounded-xl font-black hover:bg-slate-700 text-xs md:text-sm transition-all active:scale-95 flex items-center justify-center space-x-2">
            <X size={18} /> <span>Odrzuć</span>
          </button>
          <button onClick={handleConfirm} className="flex-2 py-3.5 bg-violet-600 text-white px-6 rounded-xl font-black hover:bg-violet-500 text-xs md:text-sm shadow-xl transition-all active:scale-95 flex items-center justify-center space-x-2">
            <Check size={20} /> <span>Integruj Dane</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-3xl p-5 md:p-8 mb-8 transition-all hover:border-violet-500/40">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="bg-violet-600/20 p-2.5 rounded-xl text-violet-400">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="text-xl font-black text-white leading-none mb-1">Zasil Strumień</h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">Tekst, Głos, Zdjęcia, Dokumenty</p>
          </div>
        </div>
        {isListening && <div className="text-[9px] font-black text-rose-500 uppercase bg-rose-500/10 px-3 py-1.5 rounded-full animate-pulse">Analiza głosu...</div>}
      </div>
      
      <form onSubmit={handleAnalyze} className="relative">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Opowiedz, wgraj wyciąg bankowy lub zdjęcie dokumentu..."
          className="w-full bg-slate-900/60 border border-violet-500/10 rounded-2xl p-4 pr-12 min-h-[140px] text-base text-slate-100 placeholder:text-slate-600 focus:ring-2 focus:ring-violet-500 outline-none transition-all resize-none shadow-inner"
        />

        {selectedFile && (
          <div className="absolute top-4 right-4 animate-in fade-in zoom-in-90">
             <div className="bg-violet-600/20 border border-violet-500/30 rounded-xl px-3 py-1.5 flex items-center space-x-2 text-violet-300 backdrop-blur-md">
               {getFileIcon(selectedFile.type)}
               <span className="text-[10px] font-black truncate max-w-[120px]">{selectedFile.name}</span>
               <X size={14} className="cursor-pointer hover:text-white" onClick={clearFile} />
             </div>
          </div>
        )}
        
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center space-x-2">
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              onChange={handleFileChange}
              accept="image/*,audio/*,application/pdf,text/plain"
            />
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()}
              className="p-3 bg-slate-800 text-slate-400 rounded-xl hover:bg-slate-700 hover:text-white transition-all"
              title="Upload Data (Image/Audio/Doc)"
            >
              <Paperclip size={20} />
            </button>
            <button type="button" onClick={toggleListening} className={`p-3 rounded-xl transition-all ${isListening ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>
              {isListening ? <MicOff size={20} /> : <Mic size={20} />}
            </button>
          </div>

          <button 
            type="submit" 
            disabled={(!input.trim() && !selectedFile) || isProcessing} 
            className={`px-6 py-3 bg-violet-600 text-white rounded-xl font-black shadow-lg flex items-center space-x-3 transition-all ${isProcessing ? 'opacity-50' : 'hover:bg-violet-500 active:scale-95'}`}
          >
            {isProcessing ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
            <span>Analizuj</span>
          </button>
        </div>
      </form>
    </div>
  );
};
