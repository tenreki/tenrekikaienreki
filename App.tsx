
import React, { useState, useCallback } from 'react';
import { GoogleGenAI } from "@google/genai";
import { ERA_OFFSETS, MODEL_NAME } from './constants';
import { ConversionResult } from './types';
import EraCard from './components/EraCard';

const App: React.FC = () => {
  const [inputValue, setInputValue] = useState<string>('');
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [insight, setInsight] = useState<string | null>(null);
  const [isLoadingInsight, setIsLoadingInsight] = useState(false);

  const handleConvert = useCallback(async () => {
    setError(null);
    setInsight(null);

    const yearNum = parseInt(inputValue, 10);

    if (isNaN(yearNum) || inputValue.trim() === '') {
      setError('正しい西暦を入力してくれ！');
      setResult(null);
      return;
    }

    const newResult: ConversionResult = {
      adYear: yearNum,
      tenreki: yearNum + ERA_OFFSETS.TENREKI,
      kaienreki: yearNum + ERA_OFFSETS.KAIENREKI,
    };

    setResult(newResult);
    generateAiInsight(yearNum, newResult);
  }, [inputValue]);

  const generateAiInsight = async (adYear: number, res: ConversionResult) => {
    if (!process.env.API_KEY) return;
    
    setIsLoadingInsight(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        西暦${adYear}年は、漫画『ONE PIECE』のような世界観でいうと「海円暦${res.kaienreki}年」にあたります。
        この時代の雰囲気を、大海賊時代のロマンを感じさせるような短い一言（30文字以内）で表現してください。
        「自由」「冒険」「新時代」「秘宝」などのキーワードを織り交ぜて、日本語で出力してください。
      `;
      
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
      });
      
      setInsight(response.text?.trim() || null);
    } catch (e) {
      console.error('Insight generation failed', e);
    } finally {
      setIsLoadingInsight(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 md:py-20">
      <header className="text-center mb-12">
        <div className="inline-block mb-4 p-2 bg-amber-500 rounded-full shadow-lg">
          <span className="text-3xl">☠️</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-white mb-4 tracking-tighter drop-shadow-2xl">
          あなたが産まれた年は<br/>
          <span className="text-amber-400">ワンピースの世界</span>で何年？
        </h1>
        <p className="text-amber-200/80 text-lg font-bold">海円暦・天暦コンバーター</p>
      </header>

      <main className="parchment-bg rounded-3xl shadow-2xl p-8 md:p-12 pirate-border">
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-grow">
            <label htmlFor="year-input" className="block text-sm font-black text-amber-900 mb-2 ml-1">
              西暦を打ち込め！ (例: 2000)
            </label>
            <input
              id="year-input"
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleConvert()}
              placeholder="1997"
              className="w-full px-6 py-4 text-2xl font-bold rounded-xl border-4 border-amber-800/20 focus:border-amber-700 bg-white/80 focus:ring-4 focus:ring-amber-200 outline-none transition-all placeholder-amber-900/30"
            />
          </div>
          <button
            onClick={handleConvert}
            className="md:self-end px-10 py-4 bg-amber-800 hover:bg-amber-900 text-amber-50 font-black text-xl rounded-xl shadow-xl transition-all active:scale-95 border-b-4 border-amber-950 flex items-center justify-center gap-2"
          >
            <span>出航だ！</span>
            <span>⛵</span>
          </button>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-100 text-red-800 rounded-xl border-2 border-red-200 font-black flex items-center gap-2">
            <span>🚫</span>
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <EraCard 
                label="海円暦 (Sea Circle)" 
                year={result.kaienreki} 
                colorClass="border-blue-700 bg-blue-50/50"
                icon="🌊"
              />
              <EraCard 
                label="天暦 (Celestial)" 
                year={result.tenreki} 
                colorClass="border-amber-600 bg-amber-50/50"
                icon="☀️"
              />
            </div>

            <div className="p-6 bg-amber-900/5 rounded-2xl border-2 border-dashed border-amber-800/30">
              <h4 className="text-xs font-black text-amber-800/60 uppercase tracking-widest mb-3 flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-amber-800/20 inline-block"></span>
                Log Pose Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-amber-900/80 font-bold">
                <p className="flex items-center gap-2">
                  <span className="text-amber-600">⚓</span>
                  海円暦 = 西暦 {result.adYear} - 485
                </p>
                <p className="flex items-center gap-2">
                  <span className="text-amber-600">🔭</span>
                  天暦 = 西暦 {result.adYear} + 2105
                </p>
              </div>
            </div>

            {insight && (
              <div className="text-center italic text-amber-900 font-bold py-6 px-4 bg-white/40 rounded-3xl border border-white/60 shadow-inner">
                &ldquo; {insight} &rdquo;
              </div>
            )}
            {isLoadingInsight && (
              <div className="text-center text-amber-800/50 py-4 animate-pulse font-bold">
                羅針盤が揺れている...
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="mt-16 text-center text-amber-200/40 text-sm font-bold">
        <p>「ひとつなぎの大秘宝」を夢見て。 &copy; 2024 ChronosEra Pirates</p>
      </footer>
    </div>
  );
};

export default App;
