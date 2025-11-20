import React, { useState } from 'react';
import { generatePhrasalVerbs } from '../services/geminiService';
import { VocabCard } from '../types';
import { RefreshCcw, Layers, ArrowRight, Music } from 'lucide-react';

const PhrasalVerbs: React.FC = () => {
  const [selection, setSelection] = useState('');
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const particles = ["UP", "DOWN", "IN", "OUT", "OFF", "ON", "AWAY", "OVER"];
  const topics = ["Work", "Relationships", "Travel", "Health", "Crime"];

  const handleGenerate = async (val: string) => {
    setSelection(val);
    setIsLoading(true);
    try {
      const newCards = await generatePhrasalVerbs(val);
      setCards(newCards);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Rock/Metal Theme Header */}
      <div className="relative h-48 rounded-2xl overflow-hidden shadow-lg">
        <img 
          src="https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?q=80&w=2000&auto=format&fit=crop" 
          alt="Rock Concert" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-900/90 to-transparent flex flex-col justify-end p-8">
          <div className="flex items-center gap-3 mb-2">
             <div className="p-2 bg-red-500/20 backdrop-blur rounded-lg text-red-200 border border-red-500/30">
                <Music className="w-6 h-6" />
             </div>
             <h2 className="text-3xl font-serif font-bold text-white">Phrasal Verbs Rock</h2>
          </div>
          <p className="text-slate-200 max-w-xl">¡Sube el volumen! Domina los acordes más difíciles del inglés y haz que suene natural.</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <p className="text-sm font-bold text-slate-500 uppercase mb-3">Por Partícula (Preposición)</p>
        <div className="flex flex-wrap gap-2 mb-6">
          {particles.map(p => (
            <button
              key={p}
              onClick={() => handleGenerate(`Particle: ${p}`)}
              className={`px-4 py-2 rounded-lg font-bold text-sm border transition-all ${
                selection === `Particle: ${p}` ? 'bg-red-600 text-white border-red-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-red-300'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <p className="text-sm font-bold text-slate-500 uppercase mb-3">Por Tema</p>
        <div className="flex flex-wrap gap-2">
          {topics.map(t => (
            <button
              key={t}
              onClick={() => handleGenerate(`Topic: ${t}`)}
              className={`px-4 py-2 rounded-lg font-medium text-sm border transition-all ${
                selection === `Topic: ${t}` ? 'bg-zinc-800 text-white border-zinc-800' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-zinc-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-12 h-12 border-4 border-red-200 border-t-red-600 rounded-full animate-spin mr-3"></div>
          <span className="text-slate-500">Afinando instrumentos...</span>
        </div>
      )}

      {!isLoading && cards.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cards.map((card, idx) => (
            <div key={idx} className="bg-white border border-slate-200 p-5 rounded-xl hover:shadow-md transition-shadow flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold text-slate-800">{card.word}</h3>
                <div className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded uppercase">PV</div>
              </div>
              <p className="text-slate-600 mb-3 text-sm">{card.definition}</p>
              <div className="bg-slate-50 p-3 rounded border border-slate-100 mb-3">
                <p className="text-sm italic text-slate-800">"{card.example}"</p>
              </div>
              <div className="mt-auto pt-2 border-t border-slate-100 flex gap-2 text-xs text-slate-400">
                <span className="font-bold">Syn:</span> {card.synonyms.join(', ')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PhrasalVerbs;