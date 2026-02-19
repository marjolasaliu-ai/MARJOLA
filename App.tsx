
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { generateDailyQuote, startMarjolaChat } from './services/geminiService';
import { Book, Translation, DailyQuote, SiteAssets, WorkUpdate, ChatMessage } from './types';

const SectionTitle: React.FC<{ children: React.ReactNode; light?: boolean }> = ({ children, light }) => (
  <h2 className={`text-4xl md:text-7xl font-serif font-black mb-8 md:mb-16 tracking-tighter ${light ? 'text-white' : 'text-anthracite'}`}>
    {children}
    <div className={`h-1.5 md:h-2 w-16 md:w-24 mt-3 md:mt-4 ${light ? 'bg-fuchsia' : 'bg-fuchsia'}`}></div>
  </h2>
);

const PopupManager: React.FC<{ 
  onSave: (val: string) => void, 
  onInputChange?: (val: string) => void,
  onCancel?: () => void,
  label: string, 
  placeholder: string, 
  currentValue?: string, 
  icon: string, 
  className?: string, 
  isTextArea?: boolean 
}> = ({ onSave, onInputChange, onCancel, label, placeholder, currentValue, icon, className, isTextArea }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState(currentValue || '');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setInput(currentValue || ''); }, [currentValue, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(input.trim());
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        if (isOpen && onCancel) onCancel();
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onCancel]);

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="text-[11px] uppercase tracking-[0.3em] bg-anthracite text-white px-6 py-3 hover:bg-fuchsia transition-all duration-500 rounded-full shadow-xl flex items-center gap-3 font-black"
      >
        <span>{isOpen ? 'Chiudi' : label}</span>
        <span>{icon}</span>
      </button>

      {isOpen && (
        <div className={`absolute bottom-full mb-6 right-0 ${isTextArea ? 'w-80' : 'w-64'} bg-white p-8 rounded-3xl shadow-[0_40px_80px_-15px_rgba(0,0,0,0.3)] border-2 border-fuchsia/20 z-50 fade-in`}>
          <h5 className="text-[10px] uppercase tracking-[0.4em] text-fuchsia font-black mb-6">{label}</h5>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {isTextArea ? (
              <textarea autoFocus placeholder={placeholder} value={input} rows={5} onChange={(e) => { setInput(e.target.value); onInputChange?.(e.target.value); }}
                className="w-full bg-ice border-2 border-slate-100 p-4 text-sm rounded-2xl focus:outline-none focus:border-fuchsia transition-all resize-none font-serif italic text-anthracite"
              />
            ) : (
              <input autoFocus type="text" placeholder={placeholder} value={input} onChange={(e) => { setInput(e.target.value); onInputChange?.(e.target.value); }}
                className="w-full bg-ice border-2 border-slate-100 p-4 text-sm rounded-2xl focus:outline-none focus:border-fuchsia transition-all text-anthracite"
              />
            )}
            <button type="submit" className="w-full bg-fuchsia text-white py-4 rounded-2xl text-[11px] uppercase tracking-[0.2em] font-black shadow-lg shadow-fuchsia/30 hover:bg-anthracite transition-colors">Applica</button>
          </form>
        </div>
      )}
    </div>
  );
};

const ImageManager: React.FC<{ 
  onUpload: (data: string) => void, 
  label: string, 
  className?: string 
}> = ({ onUpload, label, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { onUpload(reader.result as string); setIsOpen(false); };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) { onUpload(urlInput.trim()); setUrlInput(''); setIsOpen(false); }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button onClick={() => setIsOpen(!isOpen)} className="text-[11px] uppercase tracking-[0.3em] bg-anthracite text-white px-6 py-3 hover:bg-fuchsia transition-all duration-500 rounded-full shadow-2xl flex items-center gap-3 font-black">
        <span>{isOpen ? 'Chiudi' : label}</span>
        <span>📷</span>
      </button>

      {isOpen && (
        <div className="absolute bottom-full mb-6 right-0 w-80 bg-white p-8 rounded-3xl shadow-[0_40px_80px_-15px_rgba(0,0,0,0.3)] border-2 border-fuchsia/20 z-50 fade-in flex flex-col gap-6">
          <div className="space-y-4">
            <h5 className="text-[10px] uppercase tracking-[0.4em] text-fuchsia font-black">Link Immagine</h5>
            <form onSubmit={handleUrlSubmit} className="flex flex-col gap-3">
              <input type="text" placeholder="https://..." value={urlInput} onChange={(e) => setUrlInput(e.target.value)} className="w-full bg-ice border-2 border-slate-100 p-4 text-[12px] rounded-2xl focus:outline-none focus:border-fuchsia" />
              <button type="submit" className="w-full bg-fuchsia text-white py-3 rounded-2xl text-[11px] uppercase tracking-widest font-black shadow-lg">Carica</button>
            </form>
          </div>
          <div className="relative h-px bg-slate-100 flex items-center justify-center"><span className="bg-white px-4 text-[10px] uppercase font-black text-slate-400">oppure</span></div>
          <div className="space-y-4">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full border-4 border-dashed border-slate-100 text-slate-400 py-6 rounded-2xl text-[11px] uppercase tracking-widest font-black hover:bg-ice transition-all">Sfoglia File</button>
          </div>
        </div>
      )}
    </div>
  );
};

const STORAGE_KEY = 'marjola_modern_palette_v3';
const WORDS_DB_KEY = 'marjola_official_words_database';

interface ReceivedWord {
  id: string;
  word: string;
  timestamp: string;
  category?: string;
}

const App: React.FC = () => {
  const [quote, setQuote] = useState<string>('');
  const [isLoadingQuote, setIsLoadingQuote] = useState(true);
  const [activeSection, setActiveSection] = useState('frammenti');
  const [userWord, setUserWord] = useState('');
  const [wordSubmitted, setWordSubmitted] = useState(false);
  const [wordSearch, setWordSearch] = useState('');
  
  const [receivedWords, setReceivedWords] = useState<ReceivedWord[]>(() => {
    const saved = localStorage.getItem(WORDS_DB_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  const [assets, setAssets] = useState<SiteAssets>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
    return {
      profileImage: "https://i.ibb.co/bMcbdLNx/FB-IMG-1567627052793114430.jpg",
      bookCovers: {
        "Tutta tua": "https://i.ibb.co/jkc1KxT2/tutta-tua-EBOOK.jpg",
        "L'amore è un apostrofo nero tra le parole distinti e distanti": "https://i.ibb.co/JjDyp0gr/Lamore-e-un-apostrofo-nero-tra-le-parole-distinti-e-distanti-cover.jpg",
        "Le lettere che non mi hai mai spedito": "https://i.ibb.co/Fqd35wv7/Shabani-copertinafronte.webp"
      },
      purchaseLinks: {
        "Tutta tua": "https://www.amazon.it/TUTTA-TUA-PAV-Editore-ebook/dp/B0DK9NCTJK/",
        "L'amore è un apostrofo nero tra le parole distinti e distanti": "https://www.amazon.it/Lamore-apostrofo-parole-distinti-distanti/dp/B09P292644/",
        "Le lettere che non mi hai mai spedito": "https://www.amazon.it/lettere-che-non-hai-spedito/dp/B0GC12MKV2" 
      },
      socialLinks: { instagram: "https://www.instagram.com/marjolasdiary/", facebook: "https://www.facebook.com/mariola.pajajsaliu/", linkedin: "https://www.linkedin.com/in/marjola-saliu-901189212/" },
      workUpdates: [{ id: '1', date: 'In corso', title: 'Frammenti di Luce', description: "Un viaggio dove il caos interiore trova il suo perimetro." }],
      ongoingVerses: "Il battito non è vuoto, è un'attesa di penna."
    };
  });

  const [previewVerse, setPreviewVerse] = useState<string | null>(null);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(assets)); }, [assets]);
  useEffect(() => { localStorage.setItem(WORDS_DB_KEY, JSON.stringify(receivedWords)); }, [receivedWords]);

  const filteredWords = useMemo(() => {
    return receivedWords.filter(w => 
      w.word.toLowerCase().includes(wordSearch.toLowerCase())
    );
  }, [receivedWords, wordSearch]);

  const exportDatabase = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(receivedWords, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `marjola_database_parole_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
          entry.target.classList.add('in-view');
        }
      });
    }, { threshold: 0.3 });
    const targets = ['frammenti', 'bio', 'regalami-una-parola', 'volumi', 'traduzioni', 'officina', 'parla-con-marjola', 'oltre-i-margini', 'contatti'];
    targets.forEach(id => { const el = document.getElementById(id); if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, []);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isChatLoading) return;
    const userMsg = userInput.trim();
    setUserInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsChatLoading(true);
    try {
      const history = chatMessages.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
      const chat = startMarjolaChat(history);
      const result = await chat.sendMessageStream({ message: userMsg });
      let fullResponse = "";
      setChatMessages(prev => [...prev, { role: 'model', text: "" }]);
      for await (const chunk of result) {
        fullResponse += chunk.text;
        setChatMessages(prev => { const n = [...prev]; n[n.length-1].text = fullResponse; return n; });
      }
    } catch (error: any) {
      setChatMessages(prev => [...prev, { role: 'model', text: "La mia voce riposerà un istante. Riprova tra poco." }]);
    } finally { setIsChatLoading(false); chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }
  };

  const updateAsset = (type: any, value: any, key?: string) => {
    setAssets(prev => {
      if (type === 'profile') return { ...prev, profileImage: value };
      if (type === 'book' && key) return { ...prev, bookCovers: { ...prev.bookCovers, [key]: value } };
      if (type === 'purchase' && key) return { ...prev, purchaseLinks: { ...prev.purchaseLinks, [key]: value } };
      if (type === 'verses') { setPreviewVerse(null); return { ...prev, ongoingVerses: value }; }
      if (type === 'work') return { ...prev, workUpdates: value };
      return prev;
    });
  };

  const fetchQuote = useCallback(async () => {
    setIsLoadingQuote(true);
    const newQuote = await generateDailyQuote();
    setQuote(newQuote);
    setIsLoadingQuote(false);
  }, []);

  useEffect(() => { fetchQuote(); }, [fetchQuote]);

  const navItems = [
    { id: 'frammenti', label: 'Eco' },
    { id: 'bio', label: 'Anima' },
    { id: 'regalami-una-parola', label: 'Semi' },
    { id: 'volumi', label: 'Opere' },
    { id: 'traduzioni', label: 'Voci' },
    { id: 'officina', label: 'Lab' },
    { id: 'parla-con-marjola', label: 'Dialogo' },
    { id: 'oltre-i-margini', label: 'Social' },
    { id: 'contatti', label: 'Info' },
  ];

  return (
    <div className="min-h-screen bg-ice font-sans">
      {/* Menu Mobile (Bottom Bar) */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex lg:hidden bg-anthracite/80 backdrop-blur-xl border border-white/10 rounded-full px-4 py-3 shadow-2xl items-center gap-2 max-w-[90vw] overflow-x-auto no-scrollbar">
        {navItems.map((item) => (
          <a key={item.id} href={`#${item.id}`} 
            className={`flex items-center justify-center px-4 py-2 rounded-full transition-all text-[10px] uppercase tracking-widest font-black whitespace-nowrap ${activeSection === item.id ? 'bg-fuchsia text-white shadow-lg shadow-fuchsia/30' : 'text-white/50 hover:text-white'}`}
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* Menu Verticale Moderno (Desktop) */}
      <nav className="fixed left-0 top-0 h-full w-24 md:w-32 z-50 flex flex-col items-center justify-center gap-8 bg-anthracite border-r border-white/5 hidden lg:flex">
         <span className="absolute top-12 font-serif italic text-4xl text-white/20 select-none">M.S.</span>
         <div className="flex flex-col gap-6">
            {navItems.map((item) => (
              <a key={item.id} href={`#${item.id}`} 
                className={`relative group flex items-center justify-center w-14 h-14 rounded-2xl transition-all duration-500 border ${activeSection === item.id ? 'nav-active-modern border-white' : 'border-white/5 bg-white/5 hover:border-fuchsia/40 hover:scale-110'}`}
              >
                <span className="absolute left-full ml-6 px-4 py-2 bg-fuchsia text-white text-[10px] uppercase tracking-[0.4em] font-black rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-300 transform -translate-x-4 group-hover:translate-x-0 whitespace-nowrap shadow-2xl">
                  {item.label}
                </span>
                <span className={`w-2 h-2 rounded-full transition-colors ${activeSection === item.id ? 'bg-white' : 'bg-white/20 group-hover:bg-fuchsia'}`}></span>
              </a>
            ))}
         </div>
         <div className="absolute bottom-12 h-20 w-1 bg-gradient-to-t from-fuchsia to-transparent"></div>
      </nav>

      {/* Hero Section */}
      <header className="h-[100vh] lg:ml-32 flex flex-col justify-center items-center px-10 text-center relative overflow-hidden bg-white">
        <div className="absolute top-0 right-0 w-[60vw] h-[60vw] bg-fuchsia/5 rounded-full blur-[120px] -mr-32 -mt-32"></div>
        <div className="relative z-10 max-w-6xl">
          <h1 className="text-6xl sm:text-8xl md:text-[12rem] font-serif font-black mb-8 md:mb-12 tracking-tighter uppercase leading-[0.9] md:leading-[0.8] select-none gradient-modern">
            Marjola Saliu
          </h1>
          <p className="text-2xl sm:text-3xl md:text-5xl font-serif text-anthracite italic font-light leading-relaxed mx-auto max-w-4xl border-l-8 md:border-l-12 border-fuchsia pl-6 md:pl-10 text-left">
            La parola è l'atto estremo della <span className="font-black not-italic text-fuchsia uppercase tracking-tighter">resilienza</span>.
          </p>
          <div className="mt-12 md:mt-24 flex gap-6 md:gap-12 items-center justify-center md:justify-start">
            <div className="w-16 md:w-32 h-1 md:h-2 bg-anthracite"></div>
            <span className="text-[10px] md:text-sm uppercase tracking-[0.5em] md:tracking-[1em] text-smoke font-black">Modern Poetics</span>
            <div className="w-16 md:w-32 h-1 md:h-2 bg-fuchsia"></div>
          </div>
        </div>
      </header>

      <main className="lg:ml-32 space-y-32 md:space-y-64 pb-64 px-8 md:px-0 max-w-7xl mx-auto">
        
        {/* L'Eco del Giorno */}
        <section id="frammenti" className="section-reveal scroll-mt-32 pt-16 md:pt-32 pb-16 md:pb-32 rounded-[2.5rem] md:rounded-[4rem] shadow-xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #FDF2F8 0%, #FAE8FF 100%)' }}>
          <div className="p-8 md:p-32 text-center relative group">
            <span className="text-[12px] md:text-[14px] uppercase tracking-[0.5em] md:tracking-[1em] text-fuchsia mb-8 md:mb-16 block font-black">L'Eco del Giorno</span>
            {isLoadingQuote ? (
              <div className="animate-pulse space-y-6 md:space-y-10 max-w-3xl mx-auto">
                <div className="h-8 md:h-10 bg-white/50 rounded-full w-full"></div>
              </div>
            ) : (
              <div className="space-y-12 md:space-y-20">
                <p className="text-3xl md:text-7xl font-serif italic text-anthracite leading-[1.2] md:leading-[1.1] font-light max-w-5xl mx-auto tracking-tight px-4">
                  “{quote}”
                </p>
                <div className="flex justify-center gap-4 md:gap-8">
                  <button onClick={fetchQuote} className="px-8 md:px-12 py-4 md:py-5 bg-anthracite text-white rounded-full font-black text-[10px] md:text-xs uppercase tracking-widest hover:bg-fuchsia transition-all shadow-xl">Rigenera ✨</button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Biografia */}
        <section id="bio" className="section-reveal scroll-mt-32 pt-20 md:pt-40 pb-20 md:pb-40 rounded-[2.5rem] md:rounded-[4rem] shadow-2xl bg-anthracite text-white overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-br from-fuchsia/10 to-transparent"></div>
          <div className="px-8 md:px-32 relative z-10">
            <SectionTitle light>L'Anima dietro la Penna</SectionTitle>
            <div className="grid md:grid-cols-5 gap-12 md:gap-24 items-center">
              <div className="md:col-span-3 space-y-8 md:space-y-12 text-2xl md:text-4xl leading-snug font-light text-white/90">
                <p className="first-letter:text-7xl md:first-letter:text-9xl first-letter:font-serif first-letter:text-fuchsia first-letter:mr-4 md:first-letter:mr-8 first-letter:float-left first-letter:leading-none">
                  La poesia di Marjola Saliu è un viaggio viscerale. È la forza di chi ha attraversato il buio e ha scelto di abitare la luce, trasformando ogni frammento in bellezza.
                </p>
              </div>
              <div className="md:col-span-2 relative group">
                <div className="bg-white/5 aspect-[4/5] rounded-[2rem] md:rounded-[3rem] overflow-hidden flex items-center justify-center border-2 md:border-4 border-white/10 group-hover:scale-105 transition-all duration-1000">
                  <img src={assets.profileImage} alt="Marjola" className="w-full h-full object-cover grayscale brightness-125 contrast-110 hover:grayscale-0 transition-all duration-1000" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Regalami una parola - DATABASE IMPLEMENTATION */}
        <section id="regalami-una-parola" className="section-reveal scroll-mt-32 pt-16 md:pt-32 pb-16 md:pb-32 rounded-[2.5rem] md:rounded-[4rem] shadow-2xl text-white overflow-hidden" style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #3B82F6 100%)' }}>
          <div className="px-8 md:px-32">
            <div className="max-w-4xl mx-auto text-center mb-16 md:mb-24">
              <span className="text-[10px] md:text-[12px] uppercase tracking-[0.5em] md:tracking-[1em] text-white/50 mb-6 md:mb-8 block font-black">Il Registro della Bellezza</span>
              <h3 className="text-4xl md:text-8xl font-serif text-white mb-8 md:mb-12 tracking-tighter leading-none">Regalami una parola.</h3>
              
              <div className="relative mb-12 md:mb-20">
                {wordSubmitted ? (
                  <div className="bg-white text-anthracite p-8 md:p-16 rounded-[2rem] md:rounded-[4rem] shadow-2xl fade-in border-t-8 md:border-t-12 border-fuchsia">
                    <p className="text-2xl md:text-4xl font-serif italic tracking-tight">"Il tuo seme è stato archiviato nel database."</p>
                  </div>
                ) : (
                  <form onSubmit={(e) => { 
                    e.preventDefault(); 
                    if(userWord.trim()){ 
                      const n: ReceivedWord = {
                        id: Math.random().toString(36).substr(2, 9),
                        word: userWord.trim(),
                        timestamp: new Date().toLocaleString('it-IT')
                      }; 
                      setReceivedWords([n, ...receivedWords]); 
                      setUserWord(''); 
                      setWordSubmitted(true); 
                      setTimeout(()=>setWordSubmitted(false), 4000); 
                    }
                  }} className="flex flex-col md:flex-row gap-4 md:gap-6 items-stretch justify-center max-w-3xl mx-auto">
                    <input type="text" placeholder="Quale parola vuoi salvare?" value={userWord} onChange={(e) => setUserWord(e.target.value)}
                      className="flex-grow bg-white/10 text-white placeholder-white/30 border-2 md:border-4 border-white/20 p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] focus:outline-none focus:border-white transition-all font-serif italic text-xl md:text-3xl shadow-2xl backdrop-blur-xl"
                      maxLength={25}
                    />
                    <button type="submit" disabled={!userWord.trim()} className="bg-white text-violet px-8 md:px-12 py-6 md:py-8 rounded-[1.5rem] md:rounded-[2.5rem] font-black text-[12px] md:text-[14px] uppercase tracking-widest hover:bg-fuchsia hover:text-white transition-all shadow-2xl disabled:opacity-30">Salva Parola</button>
                  </form>
                )}
              </div>
            </div>

            {/* Dashboard Database */}
            <div className="bg-anthracite/30 backdrop-blur-3xl rounded-[2rem] md:rounded-[3rem] p-6 md:p-12 border border-white/10 shadow-3xl">
              <div className="flex flex-col md:flex-row justify-between items-center mb-8 md:mb-16 gap-6 md:gap-8">
                <div className="flex items-center gap-4 md:gap-6">
                  <div className="bg-fuchsia p-4 md:p-6 rounded-2xl md:rounded-3xl text-2xl md:text-3xl shadow-lg shadow-fuchsia/30">📚</div>
                  <div>
                    <h4 className="text-xl md:text-3xl font-black uppercase tracking-tighter">Database dei Semi</h4>
                    <p className="text-white/40 text-[10px] md:text-sm uppercase tracking-widest">{receivedWords.length} Voci Totali</p>
                  </div>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                  <input 
                    type="text" 
                    placeholder="Cerca..." 
                    value={wordSearch}
                    onChange={(e) => setWordSearch(e.target.value)}
                    className="bg-white/5 border border-white/10 p-3 md:p-4 rounded-xl md:rounded-2xl focus:outline-none focus:border-fuchsia transition-all text-xs w-full md:w-64"
                  />
                  <button 
                    onClick={exportDatabase}
                    className="bg-white/10 hover:bg-white/20 p-3 md:p-4 rounded-xl md:rounded-2xl transition-all text-lg md:text-xl"
                    title="Esporta Database JSON"
                  >
                    📥
                  </button>
                </div>
              </div>

              {filteredWords.length === 0 ? (
                <div className="py-16 md:py-24 text-center opacity-20 italic text-2xl md:text-4xl font-serif">Nessun seme trovato...</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                  {filteredWords.map((w, idx) => (
                    <div 
                      key={w.id} 
                      className="group relative bg-white/5 p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] border border-white/10 shadow-xl hover:bg-white/10 transition-all duration-500 overflow-hidden fade-in"
                      style={{ transitionDelay: `${idx * 50}ms` }}
                    >
                      <div className="absolute top-0 left-0 w-1 md:w-1.5 h-full bg-fuchsia opacity-40"></div>
                      <span className="text-xl md:text-3xl font-serif italic text-white font-bold block mb-3 md:mb-4 group-hover:text-fuchsia transition-colors tracking-tight">"{w.word}"</span>
                      <div className="flex justify-between items-center mt-4 md:mt-6">
                        <span className="block text-[7px] md:text-[8px] text-white/30 uppercase tracking-[0.2em] font-black">{w.timestamp}</span>
                        <button 
                          onClick={() => setReceivedWords(receivedWords.filter(x=>x.id!==w.id))} 
                          className="text-[8px] md:text-[10px] text-white/10 hover:text-red-400 font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all"
                        >
                          Elimina
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Opere Originali */}
        <section id="volumi" className="section-reveal scroll-mt-32 pt-16 md:pt-32 pb-16 md:pb-32 rounded-[2.5rem] md:rounded-[4rem]">
          <div className="px-8 md:px-32">
      <SectionTitle>Scaffali di Memoria</SectionTitle>
      <button 
        onClick={() => {
          const title = prompt("Inserisci il titolo del nuovo libro:");
          if (title) {
            updateAsset('book', '', title);
            updateAsset('purchase', '', title);
          }
        }}
        className="mb-12 px-8 py-4 bg-anthracite text-white rounded-full text-[10px] uppercase tracking-widest font-black hover:bg-fuchsia transition-all shadow-xl"
      >
        Aggiungi Libro
      </button>
            <div className="space-y-32 md:space-y-64">
              {Object.keys(assets.bookCovers).filter(t => t !== "Le lettere che non mi hai mai spedito").map((title, idx) => (
                <div key={idx} className="flex flex-col md:flex-row gap-12 md:gap-24 items-center group">
                  <div className="relative w-full max-w-[300px] md:max-w-none md:w-[450px] flex-shrink-0">
                    <div className="aspect-[2/3] bg-ice rounded-[2rem] md:rounded-[3rem] border-4 md:border-8 border-white overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.1)] group-hover:scale-105 transition-all duration-1000">
                      {assets.bookCovers[title] ? <img src={assets.bookCovers[title]} className="w-full h-full object-cover" alt={title} /> : <div className="h-full flex items-center justify-center font-serif text-slate-300 italic text-xl md:text-2xl">Opera</div>}
                    </div>
                    <div className="absolute -bottom-6 md:-bottom-10 -left-6 md:-left-10 flex flex-col gap-3 md:gap-4 opacity-0 group-hover:opacity-100 transition-all">
                        <ImageManager onUpload={(d) => updateAsset('book', d, title)} label="Cover" />
                        <PopupManager label="Shop" placeholder="URL Amazon" icon="🛒" currentValue={assets.purchaseLinks[title]} onSave={(v) => updateAsset('purchase', v, title)} />
                    </div>
                  </div>
                  <div className="flex-grow space-y-6 md:space-y-12 text-center md:text-left">
                    <h4 className="text-3xl md:text-8xl font-serif mb-4 md:mb-8 text-anthracite leading-tight md:leading-none font-black italic tracking-tighter drop-shadow-sm">{title}</h4>
                    <p className="text-fuchsia font-black text-xl md:text-2xl uppercase tracking-widest">PavEdizioni</p>
                    {assets.purchaseLinks[title] && (
                      <a href={assets.purchaseLinks[title]} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-4 md:gap-8 px-8 md:px-16 py-4 md:py-6 rounded-full bg-anthracite text-white text-[10px] md:text-[12px] uppercase tracking-[0.3em] md:tracking-[0.5em] font-black hover:bg-fuchsia transition-all shadow-2xl">
                        <span>Acquista ora</span> <span className="text-xl md:text-2xl">→</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Traduzioni */}
        <section id="traduzioni" className="section-reveal scroll-mt-32 pt-16 md:pt-32 pb-16 md:pb-32 rounded-[2.5rem] md:rounded-[4rem] bg-ice border-2 md:border-4 border-white shadow-xl">
          <div className="px-8 md:px-32">
            <SectionTitle>Voci Altrove</SectionTitle>
            <div className="flex flex-col md:flex-row gap-12 md:gap-24 items-center group">
               <div className="relative w-full max-w-[300px] md:max-w-none md:w-[450px] flex-shrink-0">
                  <div className="aspect-[2/3] bg-white rounded-[2rem] md:rounded-[3rem] border-4 md:border-8 border-ice overflow-hidden shadow-2xl group-hover:scale-105 transition-all duration-1000">
                    {assets.bookCovers["Le lettere che non mi hai mai spedito"] ? <img src={assets.bookCovers["Le lettere che non mi hai mai spedito"]} className="w-full h-full object-cover" alt="Le lettere che non mi hai mai spedito" /> : <div className="h-full flex items-center justify-center font-serif text-slate-300 italic text-xl md:text-2xl">Traduzione</div>}
                  </div>
                  <div className="absolute -bottom-6 md:-bottom-10 -left-6 md:-left-10 flex flex-col gap-3 md:gap-4 opacity-0 group-hover:opacity-100 transition-all">
                      <ImageManager onUpload={(d) => updateAsset('book', d, "Le lettere che non mi hai mai spedito")} label="Cover" />
                      <PopupManager label="Shop" placeholder="URL Amazon" icon="🛒" currentValue={assets.purchaseLinks["Le lettere che non mi hai mai spedito"]} onSave={(v) => updateAsset('purchase', v, "Le lettere che non mi hai mai spedito")} />
                  </div>
               </div>
               <div className="flex-grow space-y-6 md:space-y-12 text-center md:text-left">
                  <h4 className="text-3xl md:text-8xl font-serif text-anthracite leading-tight md:leading-none font-black italic tracking-tighter">Le lettere che non mi hai mai spedito</h4>
                  <div className="space-y-3 md:space-y-4">
                    <p className="text-2xl md:text-3xl font-serif italic text-smoke">di <span className="font-bold not-italic">Irena Shabani</span></p>
                    <p className="text-fuchsia font-black text-xl md:text-2xl uppercase tracking-widest">Traduzione di Marjola Saliu per Ossorosso Edizioni</p>
                  </div>
                  {assets.purchaseLinks["Le lettere che non mi hai mai spedito"] && (
                    <a href={assets.purchaseLinks["Le lettere che non mi hai mai spedito"]} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-4 md:gap-8 px-8 md:px-16 py-4 md:py-6 rounded-full bg-anthracite text-white text-[10px] md:text-[12px] uppercase tracking-[0.3em] md:tracking-[0.5em] font-black hover:bg-violet transition-all shadow-2xl">
                      <span>Acquista ora</span> <span className="text-xl md:text-2xl">→</span>
                    </a>
                  )}
               </div>
            </div>
          </div>
        </section>

        {/* Officina */}
        <section id="officina" className="section-reveal scroll-mt-32 pt-16 md:pt-32 pb-16 md:pb-32 rounded-[2.5rem] md:rounded-[4rem] shadow-2xl bg-white border-2 border-fuchsia/5 overflow-hidden">
          <div className="px-8 md:px-32">
            <div className="flex flex-col md:flex-row justify-between items-center mb-12 md:mb-24 gap-6 md:gap-8">
              <SectionTitle>Laboratorio Creativo</SectionTitle>
              <button onClick={() => updateAsset('work', [...assets.workUpdates, {id: Date.now().toString(), date: 'Nuovo', title: 'Nuovo Progetto', description: 'In stesura...'}])} className="px-8 md:px-10 py-4 md:py-5 bg-anthracite text-white rounded-full text-[10px] md:text-[11px] uppercase tracking-widest font-black hover:bg-fuchsia transition-all shadow-2xl">Aggiungi Cantiere</button>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 md:gap-16 mb-16 md:mb-24">
               <div className="md:col-span-2 relative p-8 md:p-16 bg-ice rounded-[2.5rem] md:rounded-[4rem] shadow-inner border-l-[1rem] md:border-l-[1.5rem] border-fuchsia group">
                  <span className="text-[10px] md:text-[11px] uppercase tracking-[0.5em] md:tracking-[0.8em] text-fuchsia font-black mb-6 md:mb-10 block">In Stesura</span>
                  <h3 className="text-4xl md:text-7xl font-serif text-anthracite mb-8 md:mb-12 leading-tight md:leading-[1] font-black tracking-tighter italic">Scolpendo nuove forme di gioia.</h3>
                  <p className="text-xl md:text-3xl font-serif text-smoke italic font-light max-w-3xl border-l-4 border-white pl-6 md:pl-8 opacity-70">"Il perimetro dell'anima si espande ad ogni parola scritta."</p>
               </div>

               <div className="bg-anthracite p-8 md:p-14 rounded-[2.5rem] md:rounded-[4rem] text-white shadow-2xl flex flex-col justify-between group border-t-[1rem] md:border-t-[1.5rem] border-fuchsia relative">
                  <span className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] md:tracking-[0.5em] text-fuchsia font-black mb-8 md:mb-14 block italic">Battito in Anteprima</span>
                  <p className="font-serif italic text-2xl md:text-3xl leading-relaxed text-center px-4 min-h-[120px] md:min-h-[150px] flex items-center">
                    “{previewVerse || assets.ongoingVerses || "Scolpisco parole nel buio per trovarne la luce."}”
                  </p>
                  <div className="mt-8 md:mt-14 flex justify-center">
                     <PopupManager label="Cambia Versi" placeholder="..." icon="🖋️" isTextArea currentValue={assets.ongoingVerses} onInputChange={setPreviewVerse} onSave={(v) => updateAsset('verses', v)} className="md:opacity-0 group-hover:opacity-100 transition-all" />
                  </div>
               </div>
            </div>

            <div className="grid gap-6 md:gap-12">
              {assets.workUpdates.map((update) => (
                <div key={update.id} className="relative group bg-ice p-8 md:p-12 rounded-[2rem] md:rounded-[3rem] border-l-4 md:border-l-8 border-anthracite hover:border-fuchsia transition-all duration-500 shadow-sm">
                   <h4 className="text-2xl md:text-3xl font-serif text-anthracite mb-2 md:mb-4 font-black italic">{update.title}</h4>
                   <p className="text-lg md:text-2xl text-smoke font-light italic opacity-70">"{update.description}"</p>
                   <button onClick={() => updateAsset('work', assets.workUpdates.filter(u => u.id !== update.id))} className="absolute top-6 md:top-10 right-6 md:right-10 text-[8px] md:text-[10px] uppercase tracking-widest md:opacity-0 group-hover:opacity-100 hover:text-fuchsia font-black transition-all">Elimina</button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dialogo AI */}
        <section id="parla-con-marjola" className="section-reveal scroll-mt-32 pt-16 md:pt-32 pb-16 md:pb-32 rounded-[2.5rem] md:rounded-[4rem] shadow-2xl bg-white border-2 border-slate-100">
          <div className="px-8 md:px-32">
            <SectionTitle>Parla con Marjola</SectionTitle>
            <div className="bg-ice rounded-[2rem] md:rounded-[4rem] overflow-hidden flex flex-col h-[500px] md:h-[700px] border-2 md:border-4 border-white">
               <div className="flex-grow overflow-y-auto p-6 md:p-12 space-y-8 md:space-y-12">
                  {chatMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center opacity-10">
                      <p className="font-serif italic text-2xl md:text-4xl text-anthracite">Dialoghiamo?</p>
                    </div>
                  ) : (
                    chatMessages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[90%] md:max-w-[80%] p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] shadow-xl text-lg md:text-2xl ${
                          msg.role === 'user' ? 'bg-anthracite text-white rounded-tr-none border-b-4 md:border-b-8 border-fuchsia' : 'bg-white text-anthracite rounded-tl-none font-serif italic border-b-4 md:border-b-8 border-violet'
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    ))
                  )}
                  {isChatLoading && <div className="text-fuchsia font-black uppercase tracking-widest text-[10px] md:text-xs animate-pulse">Marjola sta scrivendo...</div>}
                  <div ref={chatEndRef} />
               </div>
               <div className="p-6 md:p-12 bg-white">
                  <form onSubmit={handleChatSubmit} className="flex gap-4 md:gap-6 relative">
                     <input type="text" placeholder="Scrivi..." value={userInput} onChange={(e) => setUserInput(e.target.value)}
                        className="flex-grow bg-ice border-2 md:border-4 border-slate-50 p-6 md:p-8 pr-20 md:pr-28 rounded-[1.5rem] md:rounded-[2.5rem] focus:outline-none focus:border-fuchsia transition-all text-lg md:text-2xl"
                        disabled={isChatLoading}
                     />
                     <button type="submit" disabled={!userInput.trim() || isChatLoading} className="absolute right-2 md:right-4 top-2 md:top-4 w-12 md:w-20 h-12 md:h-20 bg-fuchsia text-white rounded-[1rem] md:rounded-[2rem] flex items-center justify-center shadow-2xl">
                        <span className="text-2xl md:text-4xl font-black">→</span>
                     </button>
                  </form>
               </div>
            </div>
          </div>
        </section>

        {/* Social */}
        <section id="oltre-i-margini" className="section-reveal scroll-mt-32 pt-16 md:pt-32 pb-16 md:pb-32 rounded-[2.5rem] md:rounded-[4rem] shadow-2xl text-white" style={{ background: 'linear-gradient(135deg, #F472B6 0%, #D946EF 100%)' }}>
          <div className="px-8 md:px-32">
            <SectionTitle light>Oltre i Margini</SectionTitle>
            <div className="grid md:grid-cols-3 gap-6 md:gap-12">
              {([['instagram', 'IG'], ['facebook', 'FB'], ['linkedin', 'IN']] as const).map(([platform, short]) => (
                <a key={platform} href={assets.socialLinks[platform as keyof typeof assets.socialLinks]} target="_blank" rel="noopener noreferrer" className="relative group p-8 md:p-16 rounded-[2rem] md:rounded-[3rem] transition-all hover:scale-105 shadow-2xl bg-white/10 border-2 border-white/20 overflow-hidden">
                  <div className="absolute -right-8 md:-right-12 -bottom-8 md:-bottom-12 text-[8rem] md:text-[15rem] font-black text-white/5 select-none">{short}</div>
                  <h4 className="text-3xl md:text-6xl font-serif mb-4 md:mb-8 capitalize font-black italic tracking-tighter">{platform}</h4>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Contatti */}
        <section id="contatti" className="section-reveal scroll-mt-32 pt-20 md:pt-40 pb-20 md:pb-40 text-center rounded-[2.5rem] md:rounded-[4rem] bg-ice">
          <div className="px-8 md:px-32">
            <SectionTitle>Contatti</SectionTitle>
            <div className="py-16 md:py-32">
              <a href="mailto:marjolasaliu@gmail.com" className="text-2xl md:text-8xl hover:text-fuchsia transition-all font-serif italic underline decoration-fuchsia decoration-4 md:decoration-12 underline-offset-[20px] md:underline-offset-[40px] font-black tracking-tighter break-all md:break-normal">
                marjolasaliu@gmail.com
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="lg:ml-32 p-20 md:p-40 text-center text-[9px] md:text-[11px] text-smoke uppercase tracking-[0.8em] md:tracking-[1.5em] font-black border-t-4 md:border-t-8 border-anthracite bg-white">
        <p>© {new Date().getFullYear()} Marjola Saliu. La parola è vita.</p>
      </footer>
    </div>
  );
};

export default App;
