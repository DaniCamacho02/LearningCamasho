
import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { VocabCard, QuizMistake } from '../types';
import { GrammarInfographic } from '../services/geminiService';
import { Trash2, BookOpen, BrainCircuit, RotateCw, Castle, AlertTriangle, Eye, EyeOff, CheckCircle } from 'lucide-react';

const Library: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'vocab' | 'grammar' | 'mistakes'>('vocab');
  const [savedVocab, setSavedVocab] = useState<VocabCard[]>([]);
  const [savedGrammar, setSavedGrammar] = useState<GrammarInfographic[]>([]);
  const [savedMistakes, setSavedMistakes] = useState<QuizMistake[]>([]);
  const [flippedCards, setFlippedCards] = useState<{ [key: number]: boolean }>({});
  const [revealedMistakes, setRevealedMistakes] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    setSavedVocab(StorageService.getVocabLibrary());
    setSavedGrammar(StorageService.getGrammarLibrary());
    setSavedMistakes(StorageService.getMistakes());
  }, [activeTab]);

  const removeVocab = (word: string) => {
    StorageService.removeVocabCard(word);
    setSavedVocab(prev => prev.filter(c => c.word !== word));
  };

  const removeGrammar = (title: string) => {
    StorageService.removeGrammarInfographic(title);
    setSavedGrammar(prev => prev.filter(c => c.title !== title));
  };

  const removeMistake = (question: string) => {
    StorageService.removeMistake(question);
    setSavedMistakes(prev => prev.filter(m => m.question !== question));
  };

  const toggleFlip = (index: number) => {
    setFlippedCards(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const toggleMistakeReveal = (index: number) => {
    setRevealedMistakes(prev => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      {/* Disney/Fantasy Theme Header */}
      <div className="relative h-48 rounded-2xl overflow-hidden shadow-lg">
        <img 
          src="https://images.unsplash.com/photo-1520942702018-08652096945f?q=80&w=2000&auto=format&fit=crop" 
          alt="Castle" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-pink-900/80 to-transparent flex flex-col justify-end p-8">
          <div className="flex items-center gap-3 mb-2">
             <div className="p-2 bg-pink-500/20 backdrop-blur rounded-lg text-pink-200 border border-pink-500/30">
                <Castle className="w-6 h-6" />
             </div>
             <h2 className="text-3xl font-serif font-bold text-white">Mi Biblioteca</h2>
          </div>
          <p className="text-slate-200 max-w-xl">Tu colección personal de tesoros lingüísticos. Donde los sueños de aprobar se hacen realidad.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-slate-200">
        <button
          onClick={() => setActiveTab('vocab')}
          className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'vocab' 
              ? 'border-blue-600 text-blue-600' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Vocabulario ({savedVocab.length})
        </button>
        <button
          onClick={() => setActiveTab('grammar')}
          className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'grammar' 
              ? 'border-blue-600 text-blue-600' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BrainCircuit className="w-4 h-4" /> Gramática ({savedGrammar.length})
        </button>
        <button
          onClick={() => setActiveTab('mistakes')}
          className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'mistakes' 
              ? 'border-red-600 text-red-600' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertTriangle className="w-4 h-4" /> Fallos y Repaso ({savedMistakes.length})
        </button>
      </div>

      {/* Content */}
      <div className="min-h-[50vh]">
        {activeTab === 'vocab' && (
          <>
            {savedVocab.length === 0 ? (
              <div className="text-center py-20 text-slate-400">
                <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p>No tienes vocabulario guardado aún.</p>
                <p className="text-sm">Dale al ❤️ en las tarjetas para añadirlas aquí.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {savedVocab.map((card, index) => (
                  <div 
                    key={index} 
                    className="group h-64 w-full cursor-pointer perspective-1000"
                    onClick={() => toggleFlip(index)}
                  >
                    {/* Use the updated clean structure for flips */}
                    <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${flippedCards[index] ? 'rotate-y-180' : ''}`}>
                      
                      {/* FRONT */}
                      <div className="absolute w-full h-full backface-hidden bg-white rounded-xl border border-slate-200 p-6 flex flex-col items-center justify-center text-center hover:shadow-xl shadow-md transition-shadow overflow-hidden">
                        <button 
                          onClick={(e) => { e.stopPropagation(); removeVocab(card.word); }}
                          className="absolute top-3 right-3 p-2 text-slate-300 hover:text-red-500 z-10"
                          title="Eliminar de biblioteca"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <h3 className="text-2xl font-serif font-bold text-slate-800 break-words w-full px-2">{card.word}</h3>
                        <div className="mt-4 text-slate-400 flex items-center gap-1 text-xs">
                          <RotateCw className="w-3 h-3" />
                        </div>
                      </div>

                      {/* BACK */}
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
            )}
          </>
        )}

        {activeTab === 'grammar' && (
          <div className="space-y-6">
            {savedGrammar.length === 0 ? (
              <div className="text-center py-20 text-slate-400">
                <BrainCircuit className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p>No tienes infografías guardadas.</p>
              </div>
            ) : (
              savedGrammar.map((info, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="bg-slate-50 p-4 flex items-center justify-between border-b border-slate-100">
                    <h3 className="font-serif font-bold text-lg text-slate-800">{info.title}</h3>
                    <button 
                      onClick={() => removeGrammar(info.title)}
                      className="text-slate-400 hover:text-red-500 p-2 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6">
                     <div className="mb-4">
                        <p className="text-slate-600">{info.concept}</p>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-blue-50 p-4 rounded-xl">
                            <h4 className="font-bold text-blue-800 text-xs uppercase mb-2">Estructura</h4>
                            {info.structure.map((s, i) => (
                                <div key={i} className="text-sm font-mono text-blue-700 mb-1">{s.formula}</div>
                            ))}
                        </div>
                        <div className="bg-emerald-50 p-4 rounded-xl">
                            <h4 className="font-bold text-emerald-800 text-xs uppercase mb-2">Ejemplo</h4>
                            <p className="text-sm italic text-emerald-900">"{info.examples[0].sentence}"</p>
                        </div>
                     </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'mistakes' && (
            <div className="space-y-6">
                {savedMistakes.length === 0 ? (
                    <div className="text-center py-20 text-slate-400">
                        <CheckCircle className="w-16 h-16 mx-auto mb-4 opacity-20 text-emerald-500" />
                        <p>¡Felicidades! No tienes errores pendientes de repaso.</p>
                        <p className="text-sm">Haz más quizzes en "Gramática Maestra" para ponerte a prueba.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {savedMistakes.map((mistake, idx) => (
                            <div key={idx} className="bg-red-50 rounded-2xl border border-red-100 p-6 relative overflow-hidden">
                                <div className="flex justify-between items-start mb-4">
                                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">{mistake.topic}</span>
                                    <button 
                                        onClick={() => removeMistake(mistake.question)}
                                        className="text-red-300 hover:text-red-600 transition-colors"
                                        title="Marcar como aprendido"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                                
                                <h4 className="text-slate-900 font-medium text-lg mb-4">{mistake.question}</h4>
                                
                                <div className="space-y-2 mb-6">
                                    {mistake.options.map((opt, i) => (
                                        <div key={i} className={`p-2 rounded border text-sm ${
                                            opt === mistake.userWrongAnswer 
                                                ? 'bg-red-100 border-red-200 text-red-800 line-through'
                                                : revealedMistakes[idx] && i === mistake.correctIndex
                                                    ? 'bg-emerald-100 border-emerald-200 text-emerald-800 font-bold'
                                                    : 'bg-white border-slate-200 text-slate-500'
                                        }`}>
                                            {opt}
                                        </div>
                                    ))}
                                </div>

                                {revealedMistakes[idx] ? (
                                    <div className="animate-in slide-in-from-top-2 fade-in">
                                        <div className="bg-white p-4 rounded-xl border border-slate-200 text-sm text-slate-700 mb-4">
                                            <span className="font-bold block mb-1 text-slate-900">Explicación:</span>
                                            {mistake.explanation}
                                        </div>
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => toggleMistakeReveal(idx)}
                                                className="flex-1 py-2 bg-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-300 text-sm"
                                            >
                                                Ocultar
                                            </button>
                                            <button 
                                                onClick={() => removeMistake(mistake.question)}
                                                className="flex-1 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 text-sm flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle className="w-4 h-4" /> ¡Dominado!
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button 
                                        onClick={() => toggleMistakeReveal(idx)}
                                        className="w-full py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Eye className="w-4 h-4" /> Revelar Solución
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};

export default Library;
