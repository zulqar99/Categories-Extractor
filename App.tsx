import React, { useState, useEffect, useRef } from 'react';
import { extractCategories } from './services/geminiService';
import { ExtractionResponse, HistoryItem } from './types';
import HistorySidebar from './components/HistorySidebar';
import ResultCard from './components/ResultCard';
import { 
    Sparkles, 
    ArrowRight, 
    Loader2, 
    ClipboardCopy, 
    Menu, 
    X, 
    Search,
    Map,
    Check
} from 'lucide-react';

const SUGGESTIONS = [
  "I need a list of all Italian restaurants in New York that also serve vegan options.",
  "Find me emergency plumbers in Texas who operate 24/7.",
  "Looking for boutique hotels in Paris with a spa.",
  "Scrape data for auto repair shops that specialize in German cars."
];

function App() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractionResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copiedAll, setCopiedAll] = useState(false);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  // Load history from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('category_extractor_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to local storage
  useEffect(() => {
    localStorage.setItem('category_extractor_history', JSON.stringify(history));
  }, [history]);

  const handleExtract = async () => {
    if (!input.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await extractCategories(input);
      setResult(data);
      
      const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        input: input,
        timestamp: Date.now(),
        result: data
      };
      
      setHistory(prev => [newItem, ...prev].slice(0, 50)); // Keep last 50
    } catch (err: any) {
      setError(err.message || "Something went wrong during extraction.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAll = () => {
    if (!result) return;
    const text = result.categories.map(c => c.category).join('\n');
    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleSuggestionClick = (text: string) => {
    setInput(text);
    if(textAreaRef.current) {
        textAreaRef.current.focus();
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500/30">
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
            className="fixed inset-0 bg-black/50 z-10 md:hidden"
            onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-20 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition-transform duration-300 ease-in-out shadow-2xl md:shadow-none`}>
        <HistorySidebar 
            history={history} 
            onSelect={(item) => {
                setInput(item.input);
                setResult(item.result);
                // On mobile, close sidebar after select
                if (window.innerWidth < 768) setSidebarOpen(false);
            }}
            onClear={() => setHistory([])}
            isOpen={true} 
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button 
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
                {sidebarOpen ? <X /> : <Menu />}
            </button>
            <div className="bg-indigo-600 p-1.5 rounded-lg">
                <Map className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              G-Maps Extractor
            </h1>
          </div>
          <div className="text-sm text-slate-500 hidden sm:block">
            Powered by Gemini 2.0 Flash
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-4xl mx-auto space-y-8">
            
            {/* Input Section */}
            <section className="space-y-4">
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-white">Client Requirement</h2>
                <p className="text-slate-400">Paste the order details from Fiverr, Upwork, or email. The AI will extract the optimal Google Maps categories.</p>
              </div>

              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
                <textarea
                  ref={textAreaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="e.g. I need a list of high-end sushi restaurants in Tokyo..."
                  className="relative w-full h-32 bg-slate-900 border border-slate-700 text-slate-200 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none font-mono text-sm leading-relaxed"
                />
              </div>

              {/* Suggestions */}
              {!result && !input && (
                <div className="flex flex-wrap gap-2">
                    <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider py-1">Try:</span>
                    {SUGGESTIONS.map((s, i) => (
                        <button 
                            key={i}
                            onClick={() => handleSuggestionClick(s)}
                            className="text-xs bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 px-3 py-1 rounded-full transition-colors"
                        >
                            {s.slice(0, 30)}...
                        </button>
                    ))}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  onClick={handleExtract}
                  disabled={loading || !input.trim()}
                  className={`
                    flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-white shadow-lg transition-all duration-300
                    ${loading || !input.trim()
                      ? 'bg-slate-700 cursor-not-allowed text-slate-400' 
                      : 'bg-indigo-600 hover:bg-indigo-500 hover:shadow-indigo-500/25 hover:scale-105 active:scale-95'
                    }
                  `}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Extract Categories
                    </>
                  )}
                </button>
              </div>
            </section>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-200 flex items-center gap-3">
                <div className="bg-red-500/20 p-2 rounded-full">
                    <X className="w-4 h-4" />
                </div>
                {error}
              </div>
            )}

            {/* Results Section */}
            {result && (
              <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-end justify-between border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-white">Extraction Results</h2>
                    <p className="text-slate-400 mt-1 max-w-2xl text-sm leading-relaxed">
                        {result.summary}
                    </p>
                  </div>
                  <button
                    onClick={handleCopyAll}
                    className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 font-medium px-4 py-2 hover:bg-indigo-500/10 rounded-lg transition-colors"
                  >
                    {copiedAll ? <Check className="w-4 h-4" /> : <ClipboardCopy className="w-4 h-4" />}
                    {copiedAll ? 'Copied!' : 'Copy All List'}
                  </button>
                </div>

                {/* Raw List Section - Added for easy single-column copying without extras */}
                <div className="bg-slate-900 rounded-xl border border-slate-700 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-700 bg-slate-800/50 flex justify-between items-center">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Clean List (Ready to Copy)</span>
                        <span className="text-[10px] text-slate-500">Single column, no extra text</span>
                    </div>
                    <textarea 
                        readOnly
                        className="w-full h-32 bg-slate-900 p-4 text-sm font-mono text-indigo-300 focus:outline-none resize-none"
                        value={result.categories.map(c => c.category).join('\n')}
                        onClick={(e) => e.currentTarget.select()}
                    />
                </div>

                <div className="grid gap-3">
                    <div className="flex items-center justify-between px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        <span>Detailed Breakdown</span>
                    </div>
                  {result.categories.map((item, index) => (
                    <ResultCard key={index} item={item} index={index} />
                  ))}
                </div>

                {result.categories.length === 0 && (
                    <div className="text-center p-12 bg-slate-900/50 rounded-xl border border-dashed border-slate-700">
                        <Search className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                        <p className="text-slate-500">No categories could be extracted. Try making the requirement more specific.</p>
                    </div>
                )}
              </section>
            )}
            
            <div className="h-12" /> {/* Bottom spacer */}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;