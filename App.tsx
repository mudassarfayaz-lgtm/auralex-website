
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI } from "@google/genai";
import { ConversionState, MediaItem, HistoryItem, TranscriptionSettings, MediaType } from './types';
import { processMediaContentStream, organizeText, rewriteText } from './services/geminiService';
import { downloadAsPdf, downloadAsTxt } from './lib/exportUtils';
import { 
  ImageIcon,
  HistoryIcon,
  CloseIcon,
  VideoIcon,
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
  SparklesIcon,
  LoadingIcon,
  CogIcon,
  CheckIcon,
  PenNibIcon,
  StudioLogoIcon,
  SunIcon,
  MoonIcon
} from './components/ui/Icons';

type Screen = 'home' | 'processing' | 'result' | 'history' | 'settings';

const HISTORY_KEY = 'auralex_history_v1';
const DRAFT_KEY = 'auralex_draft_v1';
const SETTINGS_KEY = 'auralex_settings_v1';
const THEME_KEY = 'auralex_theme';
const MAX_FILE_SIZE_MB = 250; 

const DEFAULT_SETTINGS: TranscriptionSettings = {
  model: 'flash',
  language: 'auto',
  speakerLabeling: true,
  removeFillers: true,
  punctuationDetail: 'standard',
  pdfHeader: '',
  pdfFooter: '',
  customApiKey: ''
};

const formatForEditor = (text: string): string => {
  const trimmed = text.trim();
  if (/<[a-z][\s\S]*>/i.test(trimmed)) return trimmed;
  return trimmed.replace(/\n/g, '<br/>');
};

const App: React.FC = () => {
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [processingSubtext, setProcessingSubtext] = useState('Initializing AI pipeline...');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showReference, setShowReference] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [isAIEnhancing, setIsAIEnhancing] = useState(false);
  
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved as 'light' | 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [state, setState] = useState<ConversionState>(() => {
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    const savedDraft = localStorage.getItem(DRAFT_KEY);
    const savedSettings = localStorage.getItem(SETTINGS_KEY);

    return {
      items: [],
      combinedText: savedDraft || '', 
      isProcessing: false,
      error: null,
      history: savedHistory ? JSON.parse(savedHistory) : [],
      settings: savedSettings ? { ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) } : DEFAULT_SETTINGS
    };
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  // Sync Theme
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      state.items.forEach(item => {
        if (item.preview.startsWith('blob:')) URL.revokeObjectURL(item.preview);
      });
    };
  }, []);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history));
  }, [state.history]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
  }, [state.settings]);

  useEffect(() => {
    if (state.combinedText.trim()) {
      localStorage.setItem(DRAFT_KEY, state.combinedText);
    } else {
      localStorage.removeItem(DRAFT_KEY);
    }
  }, [state.combinedText]);

  useEffect(() => {
    if (editorRef.current && activeScreen === 'result') {
      if (editorRef.current.innerHTML !== state.combinedText) {
        editorRef.current.innerHTML = state.combinedText;
      }
    }
  }, [activeScreen, state.combinedText]);

  const updateSettings = (updates: Partial<TranscriptionSettings>) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, ...updates }
    }));
  };

  const getPlainText = (html: string) => {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.innerText || div.textContent || "";
  };

  const execCommand = (e: React.MouseEvent, command: string) => {
    e.preventDefault();
    document.execCommand(command, false);
    editorRef.current?.focus();
  };

  const handleAction = async (action: 'organize' | 'rewrite') => {
    if (!state.combinedText || isAIEnhancing) return;
    setIsAIEnhancing(true);
    try {
      const raw = getPlainText(state.combinedText);
      const result = action === 'organize' 
        ? await organizeText(raw, state.settings.customApiKey) 
        : await rewriteText(raw, state.settings.customApiKey);
      setState(prev => ({ ...prev, combinedText: formatForEditor(result) }));
    } catch (e) {
      alert("AI processing failed. Check your API settings.");
    } finally {
      setIsAIEnhancing(false);
    }
  };

  const fileToBase64 = (file: File, onProgress: (pct: number) => void): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onprogress = (event) => {
        if (event.lengthComputable) {
          const readPct = Math.round((event.loaded / event.total) * 30);
          onProgress(readPct);
        }
      };
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const updateItem = (id: string, updates: Partial<MediaItem>) => {
    setState(prev => ({
      ...prev,
      items: prev.items.map(it => it.id === id ? { ...it, ...updates } : it)
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'media') => {
    const files = Array.from(e.target.files || []) as File[];
    if (!files.length) return;

    const totalSize = files.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024);
    if (totalSize > MAX_FILE_SIZE_MB) {
      alert(`Exceeds ${MAX_FILE_SIZE_MB}MB limit.`);
      return;
    }

    setUploadProgress(0);
    setActiveScreen('processing');
    setProcessingSubtext(`Initializing high-speed read...`);
    
    const initialItems: MediaItem[] = files.map(f => ({
      id: Math.random().toString(36).substr(2, 9),
      preview: URL.createObjectURL(f),
      base64: '',
      mimeType: f.type,
      status: 'pending',
      stage: 'reading',
      progress: 0,
      type: f.type.startsWith('image/') ? 'image' : (f.type.startsWith('video/') ? 'video' : 'audio'),
      _file: f
    } as any));

    setState(prev => ({ ...prev, error: null, items: initialItems, combinedText: '' }));

    try {
      let fullContent = "";
      for (let i = 0; i < initialItems.length; i++) {
        const item = initialItems[i];
        const file = (item as any)._file as File;
        
        // Reading Phase
        updateItem(item.id, { status: 'processing', stage: 'reading', progress: 0 });
        const base64 = await fileToBase64(file, (pct) => setUploadProgress(pct));

        // Processing Phase
        updateItem(item.id, { stage: 'analyzing', progress: 30, base64 });
        setProcessingSubtext(`Verbatim AI transcribing ${item.type}...`);

        const resultText = await processMediaContentStream(base64, item.mimeType, item.type, state.settings, (chunkText) => {
          updateItem(item.id, { stage: 'streaming' });
          
          setUploadProgress(prev => {
            if (prev >= 95) return prev;
            return prev + 0.8; 
          });

          setState(prev => ({ 
            ...prev, 
            combinedText: formatForEditor(fullContent + (fullContent ? "\n\n" : "") + chunkText) 
          }));
        });
        
        fullContent += (fullContent ? "\n\n" : "") + resultText;
        updateItem(item.id, { status: 'completed', progress: 100 });
      }

      setUploadProgress(100);
      const finalHtml = formatForEditor(fullContent);
      setState(prev => ({
        ...prev,
        combinedText: finalHtml,
        history: [{ 
          id: Math.random().toString(36).substr(2, 9), 
          timestamp: Date.now(), 
          text: finalHtml, 
          type: initialItems[0].type, 
          pageCount: initialItems.length, 
          title: `Scan ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` 
        }, ...prev.history].slice(0, 50)
      }));
      
      setTimeout(() => setActiveScreen('result'), 400);
    } catch (err: any) {
      setUploadProgress(0);
      setState(prev => ({ ...prev, error: err.message || "Transcription failed." }));
    }
  };

  const reset = useCallback(() => {
    setActiveScreen('home');
    setState(p => ({ ...p, error: null, items: [] }));
  }, []);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const renderMediaPreview = (item: MediaItem, className: string = "w-full h-full object-cover") => {
    if (item.type === 'video') return <video src={item.preview} className={className} muted autoPlay loop playsInline />;
    if (item.type === 'audio') return <div className="flex flex-col items-center justify-center h-full bg-slate-900 text-slate-400"><VideoIcon className="w-8 h-8 mb-2" />Audio</div>;
    return <img src={item.preview} className={className} alt="Source" />;
  };

  return (
    <div className="min-h-screen flex flex-col font-sans overflow-x-hidden transition-colors duration-300 dark:text-white">
      <header className="fixed top-0 inset-x-0 glass z-[100] h-20 px-6 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <div onClick={reset} className="flex items-center gap-4 cursor-pointer group">
          <div className="w-11 h-11 bg-brand-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-brand-600/20 group-hover:scale-110 transition-all duration-300">
            <StudioLogoIcon className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white">Auralex</h1>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={toggleTheme} 
            className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${theme === 'light' ? 'bg-brand-50 text-brand-600' : 'bg-slate-800 text-brand-300'}`}
          >
            {theme === 'light' ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
          </button>
          <button 
            onClick={() => setActiveScreen('history')} 
            className="w-11 h-11 rounded-2xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            <HistoryIcon className="w-5 h-5 text-slate-500" />
          </button>
        </div>
      </header>

      <main className="flex-1 mt-20 pb-40 max-w-6xl mx-auto w-full px-6 page-transition">
        {activeScreen === 'home' && (
          <div className="py-24 space-y-16 animate-slide-up text-center">
            <div className="space-y-6">
              <h2 className="text-6xl md:text-8xl font-black tracking-tighter leading-none text-slate-900 dark:text-white">Auralex <span className="text-brand-600">Pro</span></h2>
              <p className="text-slate-400 dark:text-slate-500 text-lg max-w-xl mx-auto">Ultimate verbatim transcription studio for handwriting and video.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div onClick={() => fileInputRef.current?.click()} className="poly-card p-12 rounded-[40px] cursor-pointer group hover:border-brand-500 relative overflow-hidden">
                <ImageIcon className="w-12 h-12 mx-auto mb-6 text-brand-600" />
                <h3 className="text-3xl font-black mb-2 dark:text-white">Digitize Image</h3>
                <p className="text-slate-500">OCR & Handwriting</p>
              </div>
              <div onClick={() => mediaInputRef.current?.click()} className="poly-card p-12 rounded-[40px] cursor-pointer group hover:border-brand-500 relative overflow-hidden">
                <VideoIcon className="w-12 h-12 mx-auto mb-6 text-slate-600 dark:text-slate-400" />
                <h3 className="text-3xl font-black mb-2 dark:text-white">Turbo Media</h3>
                <p className="text-slate-500">Video & Audio Transcription</p>
              </div>
            </div>
          </div>
        )}

        {activeScreen === 'processing' && (
          <div className="py-24 flex flex-col items-center space-y-12 text-center animate-slide-up">
            <div className="relative">
              <div className="w-32 h-32 rounded-full border-[6px] border-slate-100 dark:border-slate-800 border-t-brand-600 animate-spin"></div>
              <SparklesIcon className="absolute inset-0 m-auto w-10 h-10 text-brand-600 animate-pulse" />
            </div>
            <div className="space-y-4 w-full max-w-md">
              <h2 className="text-4xl font-black dark:text-white">{processingSubtext}</h2>
              <div className="w-full h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700">
                <div className="h-full bg-brand-600 transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{Math.round(uploadProgress)}% Complete</p>
            </div>
            {state.error && <div className="p-8 bg-rose-50 dark:bg-rose-900/20 text-rose-600 rounded-[32px] font-bold border border-rose-100 dark:border-rose-900/30">{state.error}</div>}
          </div>
        )}

        {activeScreen === 'result' && (
          <div className="py-12 space-y-8 animate-slide-up">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 glass p-6 rounded-[32px] sticky top-24 z-50">
              <button onClick={reset} className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center"><CloseIcon className="w-6 h-6 dark:text-white" /></button>
              <div className="flex items-center gap-3">
                <button onClick={() => handleAction('organize')} disabled={isAIEnhancing} className="px-6 py-3 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-2xl text-[10px] font-black uppercase transition-all">Format</button>
                <button onClick={() => handleAction('rewrite')} disabled={isAIEnhancing} className="px-6 py-3 bg-brand-600 text-white rounded-2xl text-[10px] font-black uppercase transition-all">Rewrite</button>
                <button onClick={() => downloadAsPdf(state.combinedText, state.settings.pdfHeader, state.settings.pdfFooter)} className="px-6 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase shadow-lg transition-all">Export PDF</button>
              </div>
            </div>
            <div className="poly-card rounded-[40px] bg-white dark:bg-slate-800 min-h-[70vh] flex flex-col shadow-2xl overflow-hidden">
                <div className="px-8 py-4 border-b border-slate-50 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex gap-2">
                    <button onMouseDown={(e) => execCommand(e, 'bold')} className="w-10 h-10 flex items-center justify-center bg-slate-50 dark:bg-slate-700 rounded-xl"><BoldIcon className="w-4 h-4 dark:text-white" /></button>
                    <button onMouseDown={(e) => execCommand(e, 'italic')} className="w-10 h-10 flex items-center justify-center bg-slate-50 dark:bg-slate-700 rounded-xl"><ItalicIcon className="w-4 h-4 dark:text-white" /></button>
                  </div>
                  <button onClick={() => { navigator.clipboard.writeText(getPlainText(state.combinedText)); setCopySuccess(true); setTimeout(() => setCopySuccess(false), 2000); }} className="text-[10px] font-black uppercase text-brand-600">{copySuccess ? 'Copied' : 'Copy Text'}</button>
                </div>
                <div ref={editorRef} contentEditable onInput={(e) => setState(p => ({ ...p, combinedText: (e.target as HTMLDivElement).innerHTML }))} className="p-12 outline-none text-xl leading-relaxed custom-scrollbar flex-1 dark:text-slate-200" />
            </div>
          </div>
        )}

        {activeScreen === 'history' && (
          <div className="py-12 space-y-12 animate-slide-up">
            <h2 className="text-6xl font-black dark:text-white">History</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {state.history.map(h => (
                <div key={h.id} onClick={() => { setState(p => ({ ...p, combinedText: h.text })); setActiveScreen('result'); }} className="poly-card p-6 rounded-[32px] cursor-pointer hover:border-brand-500">
                  <div className="aspect-video bg-slate-900 rounded-2xl mb-4 flex items-center justify-center">
                    <HistoryIcon className="w-12 h-12 text-white opacity-20" />
                  </div>
                  <h4 className="font-bold truncate dark:text-white">{h.title}</h4>
                  <p className="text-[10px] uppercase text-slate-400 mt-2">{new Date(h.timestamp).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeScreen === 'settings' && (
          <div className="py-12 animate-slide-up max-w-xl mx-auto space-y-8">
            <h2 className="text-6xl font-black dark:text-white">Settings</h2>
            
            {/* MANUAL API KEY SECTION */}
            <div className="poly-card p-8 rounded-[40px] space-y-6 border-indigo-500/20">
              <div className="flex items-center gap-3">
                <PenNibIcon className="w-6 h-6 text-indigo-600" />
                <h3 className="text-sm font-black uppercase tracking-widest text-indigo-600">Add Your Own API</h3>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Manually input your Google Gemini API key to use the app with your own quota and project.
              </p>
              <div className="space-y-4">
                <div className="relative">
                  <input 
                    type="password" 
                    placeholder="Enter your API Key..."
                    value={state.settings.customApiKey || ''}
                    onChange={e => updateSettings({ customApiKey: e.target.value })}
                    className="w-full bg-slate-100 dark:bg-slate-700 dark:text-white px-4 py-4 rounded-2xl text-sm border border-slate-200 dark:border-slate-600 outline-none focus:ring-2 focus:ring-indigo-500/30 font-mono"
                  />
                  {state.settings.customApiKey && (
                    <button 
                      onClick={() => updateSettings({ customApiKey: '' })}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase text-rose-500"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {state.settings.customApiKey && (
                  <div