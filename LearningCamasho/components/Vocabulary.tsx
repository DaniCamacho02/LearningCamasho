
import React, { useState, useEffect } from 'react';
import { generateVocabList } from '../services/geminiService';
import { StorageService } from '../services/storageService';
import { VocabCard } from '../types';
import { RefreshCcw, Brain, Sparkles, RotateCw, Heart, Search, Download, Save, Box, Volume2 } from 'lucide-react';

const Vocabulary: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedWords, setSavedWords] = useState<Set<string>>(new Set());
  const [filterText, setFilterText] = useState('');

  // Track flipped state for each card index
  const [flippedCards, setFlippedCards] = useState<{ [key: number]: boolean }>({});

  // Sync saved state on mount and changes
  useEffect(() => {
    const saved = StorageService.getVocabLibrary();
    setSavedWords(new Set(saved.map(c => c.word.toLowerCase())));
  }, []);

  const handleGenerate = async () => {
    if (!topic) return;
    setIsLoading(true);
    setError(null);
    setFlippedCards({});
    setFilterText('');
    try {
      const newCards = await generateVocabList(topic);
      if (newCards.length === 0) {
        setError("No se pudieron generar las tarjetas. Intenta de nuevo o cambia el tema.");
      } else {
        setCards(newCards);
        StorageService.addXP(20); // XP Reward for generation
      }
    } catch (e) {
      setError("Hubo un error al conectar con la IA.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFlip = (index: number) => {
    setFlippedCards(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const toggleSave = (e: React.MouseEvent, card: VocabCard) => {
    e.stopPropagation(); // Prevent flip
    const wordLower = card.word.toLowerCase();
    if (savedWords.has(wordLower)) {
      StorageService.removeVocabCard(card.word);
      const newSet = new Set(savedWords);
      newSet.delete(wordLower);
      setSavedWords(newSet);
    } else {
      StorageService.saveVocabCard(card);
      setSavedWords(new Set(savedWords).add(wordLower));
    }
  };

  const playAudio = (e: React.MouseEvent, text: string) => {
    e.stopPropagation();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-GB'; // Cambridge Accent preference
    window.speechSynthesis.speak(utterance);
  };

  const saveAll = () => {
    const cardsToSave = filteredCards;
    let newCount = 0;
    cardsToSave.forEach(card => {
      if (!savedWords.has(card.word.toLowerCase())) {
        StorageService.saveVocabCard(card);
        newCount++;
      }
    });
    // Refresh saved set
    const saved = StorageService.getVocabLibrary();
    setSavedWords(new Set(saved.map(c => c.word.toLowerCase())));
    alert(`¡${newCount} palabras nuevas guardadas en tu Biblioteca!`);
  };

  const downloadCSV = () => {
    if (cards.length === 0) return;
    const headers = "Word,Definition,Example,Synonyms\n";
    const rows = cards.map(c => 
      `"${c.word}","${c.definition}","${c.example}","${c.synonyms.join(', ')}"`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `vocabulario_${topic.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredCards = cards.filter(c => 
    c.word.toLowerCase().includes(filterText.toLowerCase()) || 
    c.definition.toLowerCase().includes(filterText.toLowerCase())
  );

  const suggestedTopics = ["Medio Ambiente", "Tecnología", "Trabajo y Negocios", "Educación", "Problemas Sociales", "Arte y Cultura", "Salud Mental", "Economía Global"];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Magic Theme Header */}
      <div className="relative h-48 rounded-2xl overflow-hidden mb-8 shadow-lg">
        <img 
          src="https://images.unsplash.com/photo-1534375971785-5c1826f739d8?q=80&w=2000&auto=format&fit=crop" 
          alt="Magic Cards" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent flex flex-col justify-end p-8">
          <div className="flex items-center gap-3 mb-2">
             <div className="p-2 bg-purple-500/20 backdrop-blur rounded-lg text-purple-200 border border-purple-500/30">
                <Sparkles className="w-6 h-6" />
             </div>
             <h2 className="text-3xl font-serif font-bold text-white">Vocabulario Mágico</h2>
          </div>
          <p className="text-slate-200 max-w-xl">Genera sets de 40 palabras avanzadas. Domina el arte de las palabras como un mago domina sus cartas.</p>
        </div>
      </div>

      {/* Generator Section */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-2">¿Qué tema quieres dominar hoy?</label>
            <div className="relative">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ej: Cambio Climático, Teletrabajo, Psicología..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              />
              <Box className="absolute right-3 top-3.5 w-5 h-5 text-slate-400" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {suggestedTopics.map(t => (
                <button
                  key={t}
                  onClick={() => setTopic(t)}
                  className="text-xs px-3 py-1 bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 rounded-full transition-colors"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading || !topic}
            className="md:self-start mt-auto px-6 py-3.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-blue-200"
          >
            {isLoading ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5" />}
            Generar Set (40)
          </button>
        </div>
      </div>

      {/* Toolbar & Filters (Only visible if we have cards) */}
      {cards.length > 0 && !isLoading && (
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input 
                    type="text" 
                    placeholder="Buscar en este set..." 
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>
            <div className="flex gap-2 w-full md:w-auto">
                <button onClick={saveAll} className="flex-1 md:flex-none px-4 py-2 bg-white border border-slate-300 text-slate-700 font-medium rounded-lg text-sm hover:bg-slate-50 flex items-center justify-center gap-2">
                    <Save className="w-4 h-4" /> Guardar Todo
                </button>
                <button onClick={downloadCSV} className="flex-1 md:flex-none px-4 py-2 bg-white border border-slate-300 text-slate-700 font-medium rounded-lg text-sm hover:bg-slate-50 flex items-center justify-center gap-2">
                    <Download className="w-4 h-4" /> Exportar CSV
                </button>
            </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Fabricando 40 tarjetas de conocimiento...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-center text-red-700">
            <p>{error}</p>
        </div>
      )}

      {/* FLIP CARDS GRID */}
      {!isLoading && filteredCards.length > 0 && (
        <>
            <p className="text-sm text-slate-500 font-medium">Mostrando {filteredCards.length} palabras</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredCards.map((card, index) => (
                <div 
                  key={index} 
                  className="group h-64 w-full cursor-pointer perspective-1000"
                  onClick={() => toggleFlip(index)}
                >
                  {/* Card Container (The Flipper) */}
                  <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${flippedCards[index] ? 'rotate-y-180' : ''}`}>
                    
                    {/* FRONT FACE */}
                    <div className="absolute w-full h-full backface-hidden bg-white rounded-xl border border-slate-200 p-6 flex flex-col items-center justify-center text-center hover:shadow-xl shadow-md transition-shadow overflow-hidden">
                      
                      {/* Decorative Card Pattern */}
                      <div className="absolute inset-0 opacity-5 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-400 via-white to-transparent" style={{backgroundSize: '10px 10px'}}></div>
                      
                      <div className="absolute top-3 left-3 flex gap-1 z-10">
                          <button 
                              onClick={(e) => playAudio(e, card.word)}
                              className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-400 hover:text-blue-500"
                              title="Escuchar pronunciación"
                          >
                              <Volume2 className="w-5 h-5" />
                          </button>
                      </div>

                      <button 
                          onClick={(e) => toggleSave(e, card)}
                          className="absolute top-3 right-3 p-2 rounded-full hover:bg-slate-100 transition-colors z-10"
                          >
                          <Heart className={`w-5 h-5 ${savedWords.has(card.word.toLowerCase()) ? 'fill-red-500 text-red-500' : 'text-slate-300'}`} />
                      </button>
                      <div className="mb-2 text-xs font-bold tracking-widest text-blue-500 uppercase z-10">Card #{index + 1}</div>
                      <h3 className="text-2xl font-serif font-bold text-slate-800 break-words w-full px-2 z-10">{card.word}</h3>
                      <div className="mt-4 text-slate-400 flex items-center gap-1 text-xs z-10">
                          <RotateCw className="w-3 h-3" /> Toca para girar
                      </div>
                    </div>

                    {/* BACK FACE */}
                    <div className="absolute w-full h-full backface-hidden bg-slate-900 rounded-xl border border-slate-700 p-5 rotate-y-180 text-white flex flex-col overflow-y-auto scrollbar-hide shadow-xl">
                      <div className="mb-3">
                          <span className="text-[10px] uppercase tracking-wider text-blue-400 font-bold">Definición</span>
                          <p className="text-sm font-medium leading-tight">{card.definition}</p>
                      </div>
                      
                      <div className="mb-3 bg-slate-800 p-2 rounded border border-slate-700">
                          <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold">Ejemplo</span>
                          <p className="text-xs italic text-slate-300">"{card.example}"</p>
                      </div>

                      <div className="mt-auto pt-2 border-t border-slate-800 grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-[10px] uppercase text-slate-500 font-bold">Sinónimos</span>
                            <div className="text-xs text-slate-300 truncate">{card.synonyms.slice(0,2).join(', ')}</div>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase text-slate-500 font-bold">Collocation</span>
                            <div className="text-xs text-slate-300 truncate">{card.collocations[0]}</div>
                          </div>
                      </div>
                    </div>

                  </div>
                </div>
            ))}
            </div>
        </>
      )}

      {/* Empty State */}
      {!isLoading && cards.length === 0 && !error && (
        <div className="text-center py-20 bg-white/50 rounded-3xl border border-dashed border-slate-300">
          <Brain className="w-16 h-16 mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-medium text-slate-600">Vocabulario Interactivo</h3>
          <p className="text-slate-500">Introduce un tema para generar un mazo de 40 cartas.</p>
        </div>
      )}
    </div>
  );
};

export default Vocabulary;
