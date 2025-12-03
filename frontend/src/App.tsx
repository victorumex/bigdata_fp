import React, { useState } from 'react';
import { 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  AlertCircle,
  BrainCircuit,
  DollarSign
} from 'lucide-react';
import { analyzeStock } from './services/geminiService';
import { StockAnalysis, Recommendation } from './types';
import StockChart from './components/StockChart';

const App: React.FC = () => {
  const [symbol, setSymbol] = useState('');
  const [data, setData] = useState<StockAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol) return;

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const result = await analyzeStock(symbol.toUpperCase());
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan yang tidak diketahui.");
    } finally {
      setLoading(false);
    }
  };

  const getRecColor = (rec: Recommendation) => {
    switch (rec) {
      case Recommendation.BUY: return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case Recommendation.SELL: return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
      default: return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-12">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
              SahamAI Forecast
            </h1>
          </div>
          <div className="text-xs text-slate-500 hidden sm:block">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Search Section */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold mb-2">Analisis Saham Cerdas</h2>
            <p className="text-slate-400">Masukkan kode saham (contoh: BBCA, TLKM, GOTO) untuk mendapatkan prediksi AI.</p>
          </div>
          
          <form onSubmit={handleSearch} className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
            </div>
            <input
              type="text"
              className="block w-full pl-11 pr-4 py-4 bg-slate-900 border border-slate-700 rounded-xl text-lg placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-lg"
              placeholder="Cari Kode Saham (e.g. BBCA)"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
            />
            <button
              type="submit"
              disabled={loading || !symbol}
              className="absolute right-2 top-2 bottom-2 px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Analisis</span>
                  <BrainCircuit className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
          {/* Quick suggestions */}
          <div className="mt-3 flex gap-2 justify-center text-sm text-slate-500">
            <span>Populer:</span>
            {['BBCA', 'BBRI', 'TLKM', 'ASII', 'GOTO'].map(s => (
              <button 
                key={s} 
                onClick={() => setSymbol(s)}
                className="hover:text-indigo-400 transition-colors cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 flex items-center gap-3 text-rose-400 mb-8 max-w-2xl mx-auto">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Results Dashboard */}
        {data && !loading && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in-up">
            
            {/* Left Column: Chart & Stats */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header Card */}
              <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-3xl font-bold text-white">{data.symbol}</h2>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getRecColor(data.recommendation)}`}>
                      {data.recommendation}
                    </span>
                  </div>
                  <p className="text-slate-400">{data.companyName}</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-mono font-bold text-white">
                    Rp {new Intl.NumberFormat('id-ID').format(data.currentPrice)}
                  </div>
                  <div className={`flex items-center justify-end gap-1 font-medium ${data.priceChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {data.priceChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    {data.priceChange > 0 ? '+' : ''}{data.priceChange} ({data.priceChangePercent}%)
                  </div>
                </div>
              </div>

              {/* Chart Component */}
              <StockChart data={data.chartData} />

              {/* Key Levels Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <p className="text-slate-500 text-sm mb-1">Support Terdekat</p>
                  <p className="text-xl font-bold text-emerald-400">Rp {new Intl.NumberFormat('id-ID').format(data.keySupport)}</p>
                </div>
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <p className="text-slate-500 text-sm mb-1">Resistance Terdekat</p>
                  <p className="text-xl font-bold text-rose-400">Rp {new Intl.NumberFormat('id-ID').format(data.keyResistance)}</p>
                </div>
              </div>
            </div>

            {/* Right Column: Analysis Text */}
            <div className="space-y-6">
              <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 h-full">
                <div className="flex items-center gap-2 mb-4 text-indigo-400">
                  <Activity className="w-5 h-5" />
                  <h3 className="font-bold text-lg">Analisis Teknikal</h3>
                </div>
                <div className="prose prose-invert prose-sm text-slate-300 leading-relaxed mb-6">
                  {data.technicalAnalysis}
                </div>

                <div className="w-full h-px bg-slate-800 my-6"></div>

                <div className="flex items-center gap-2 mb-4 text-cyan-400">
                  <DollarSign className="w-5 h-5" />
                  <h3 className="font-bold text-lg">Fundamental Ringkas</h3>
                </div>
                <div className="prose prose-invert prose-sm text-slate-300 leading-relaxed">
                  {data.fundamentalSummary}
                </div>
                
                <div className="mt-8 bg-slate-800/50 rounded-lg p-4 text-xs text-slate-500 border border-slate-700/50">
                  <p className="font-semibold text-slate-400 mb-1">Disclaimer:</p>
                  Data dan analisis di atas dihasilkan oleh AI (Artificial Intelligence) untuk tujuan simulasi dan edukasi. Jangan gunakan sebagai satu-satunya dasar keputusan investasi finansial Anda.
                </div>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
};

export default App;