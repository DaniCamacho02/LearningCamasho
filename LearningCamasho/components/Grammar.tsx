
import React, { useState, useEffect } from 'react';
import { explainGrammarPoint, generateGrammarQuiz, generateWordFormation, GrammarInfographic } from '../services/geminiService';
import { StorageService } from '../services/storageService';
import { QuizQuestion, WordFormationExercise, QuizMistake } from '../types';
import { Check, X, Download, Printer, Palette, Heart, Gamepad2, Terminal } from 'lucide-react';

const Grammar: React.FC = () => {
  const [selectedTopic, setSelectedTopic] = useState('Inversion');
  const [mode, setMode] = useState<'learn' | 'quiz' | 'formation'>('learn');
  const [infographic, setInfographic] = useState<GrammarInfographic | null>(null);
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [formationExercises, setFormationExercises] = useState<WordFormationExercise[]>([]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({}); // For Quiz
  const [textAnswers, setTextAnswers] = useState<{ [key: number]: string }>({}); // For Word Formation
  
  const [showResults, setShowResults] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const topics = [
    "Inversion (Auxiliary)",
    "Cleft Sentences",
    "Mixed Conditionals",
    "Passive Voice (Impersonal & Causative)",
    "Subjunctive Mood",
    "Participle Clauses",
    "Future in the Past",
    "Wish / If only / Regrets",
    "Relative Clauses (Advanced)",
    "Gerunds vs Infinitives",
    "Modal Verbs for Speculation",
    "Discourse Markers",
    "Verbs of Perception",
    "Emphasis & Fronting"
  ];

  const handleLoadContent = async () => {
    setIsLoading(true);
    setShowResults(false);
    setAnswers({});
    setTextAnswers({});
    try {
      if (mode === 'learn') {
        const data = await explainGrammarPoint(selectedTopic);
        setInfographic(data);
        if (data) {
          setIsSaved(StorageService.isGrammarSaved(data.title));
        }
      } else if (mode === 'quiz') {
        const questions = await generateGrammarQuiz(selectedTopic);
        setQuiz(questions);
      } else if (mode === 'formation') {
        const exercises = await generateWordFormation();
        setFormationExercises(exercises);
      }
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    handleLoadContent();
  }, [mode, selectedTopic]);

  const handleQuizAnswer = (qIndex: number, optIndex: number) => {
    if (showResults) return;
    setAnswers(prev => ({ ...prev, [qIndex]: optIndex }));
  };

  const handleTextAnswer = (index: number, value: string) => {
    setTextAnswers(prev => ({ ...prev, [index]: value }));
  };

  const calculateScore = () => {
    let correct = 0;
    quiz.forEach((q, i) => {
      if (answers[i] === q.correctIndex) correct++;
    });
    return correct;
  };
  
  const calculateFormationScore = () => {
    let correct = 0;
    formationExercises.forEach((q, i) => {
      if (textAnswers[i]?.trim().toUpperCase() === q.answer.toUpperCase()) correct++;
    });
    return correct;
  };

  const finishQuiz = () => {
    setShowResults(true);
    const score = calculateScore();
    
    // Save mistakes
    let mistakeCount = 0;
    quiz.forEach((q, i) => {
      if (answers[i] !== q.correctIndex) {
        const mistake: QuizMistake = {
          ...q,
          userWrongAnswer: q.options[answers[i]],
          timestamp: Date.now(),
          topic: selectedTopic
        };
        StorageService.saveMistake(mistake);
        mistakeCount++;
      }
    });

    if (mistakeCount > 0) {
        // Notify user about mistakes saved
        // (Could use a toast here, for now we rely on the result text)
    }

    if (score === quiz.length) StorageService.addXP(100); // Bonus for perfect 10/10
    else StorageService.addXP(score * 5); // 5 XP per correct answer
  };

  const finishFormation = () => {
    setShowResults(true);
    const score = calculateFormationScore();
    if (score === formationExercises.length) StorageService.addXP(50);
    else if (score > 0) StorageService.addXP(20);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    if (!infographic) return;
    if (isSaved) {
      StorageService.removeGrammarInfographic(infographic.title);
      setIsSaved(false);
    } else {
      StorageService.saveGrammarInfographic(infographic);
      setIsSaved(true);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      {/* Video Game Theme Header */}
      <div className="relative h-48 rounded-2xl overflow-hidden mb-8 shadow-lg">
        <img 
          src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2000&auto=format&fit=crop" 
          alt="Retro Gaming" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/90 to-transparent flex flex-col justify-end p-8">
          <div className="flex items-center gap-3 mb-2">
             <div className="p-2 bg-indigo-500/20 backdrop-blur rounded-lg text-indigo-200 border border-indigo-500/30">
                <Gamepad2 className="w-6 h-6" />
             </div>
             <h2 className="text-3xl font-serif font-bold text-white">Gramática Maestra</h2>
          </div>
          <p className="text-slate-200 max-w-xl">Sube de nivel. Desbloquea estructuras complejas y derrota al Jefe Final (El Examen).</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <p className="text-slate-600">Selecciona tu misión:</p>
        
        <div className="flex bg-white rounded-lg p-1 shadow-sm border border-slate-200 overflow-x-auto">
          <button
            onClick={() => setMode('learn')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${mode === 'learn' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <Palette className="w-4 h-4 inline mr-2"/>
            Tutorial
          </button>
          <button
            onClick={() => setMode('quiz')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${mode === 'quiz' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <Check className="w-4 h-4 inline mr-2"/>
            Quiz (10)
          </button>
          <button
            onClick={() => setMode('formation')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${mode === 'formation' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <Terminal className="w-4 h-4 inline mr-2"/>
            Word Formation
          </button>
        </div>
      </div>

      {mode !== 'formation' && (
        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto scrollbar-hide border-b border-slate-200 pb-4 print:hidden">
            {topics.map(t => (
            <button
                key={t}
                onClick={() => setSelectedTopic(t)}
                className={`px-4 py-2 rounded-full text-sm border transition-all ${
                selectedTopic === t 
                    ? 'bg-slate-800 text-white border-slate-800' 
                    : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-400'
                }`}
            >
                {t}
            </button>
            ))}
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 animate-pulse">Cargando nivel...</p>
        </div>
      ) : (
        <div className="min-h-[400px]">
          {mode === 'learn' && infographic && (
            <div className="animate-in fade-in zoom-in duration-300">
               <div className="flex justify-end mb-4 print:hidden gap-2">
                 <button onClick={handleSave} className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm font-medium border ${isSaved ? 'bg-pink-50 border-pink-200 text-pink-600' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                   <Heart className={`w-4 h-4 ${isSaved ? 'fill-pink-500' : ''}`} /> 
                   {isSaved ? 'Guardado' : 'Guardar en Biblioteca'}
                 </button>
                 <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors text-sm font-medium">
                   <Printer className="w-4 h-4" /> Imprimir / PDF
                 </button>
               </div>
               
               {/* INFOGRAPHIC CARD */}
               <div id="grammar-infographic" className="bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200 relative overflow-hidden print:shadow-none print:border-none print:p-0">
                 <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
                 
                 <div className="text-center mb-10">
                   <span className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">Grammar Cheat Sheet</span>
                   <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 mt-2 mb-4">{infographic.title}</h1>
                   <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">{infographic.concept}</p>
                 </div>

                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                   {/* Structure Box */}
                   <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                     <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                       <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-sm">01</span>
                       Estructura
                     </h3>
                     <div className="space-y-3">
                       {infographic.structure.map((s, idx) => (
                         <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                           <div className="text-xs font-bold text-slate-400 uppercase mb-1">{s.label}</div>
                           <div className="font-mono text-blue-700 font-medium text-lg">{s.formula}</div>
                         </div>
                       ))}
                     </div>
                   </div>

                   {/* Examples Box */}
                   <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                     <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                       <span className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center text-sm">02</span>
                       Ejemplos Reales
                     </h3>
                     <div className="space-y-4">
                       {infographic.examples.map((ex, idx) => (
                         <div key={idx} className="relative pl-4 border-l-2 border-emerald-300">
                           <p className="text-lg font-serif text-slate-800 italic mb-1">"{ex.sentence}"</p>
                           <p className="text-sm text-slate-500">{ex.context}</p>
                         </div>
                       ))}
                     </div>
                   </div>
                 </div>

                 {/* Footer Grid */}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   <div className="md:col-span-2 bg-amber-50 rounded-2xl p-6 border border-amber-100">
                     <h3 className="font-bold text-amber-800 mb-3 flex items-center gap-2">
                       ⚠️ Errores Comunes
                     </h3>
                     <div className="space-y-3">
                       {infographic.commonMistakes.map((m, idx) => (
                         <div key={idx} className="flex items-start gap-3 text-sm">
                           <div className="text-red-500 line-through opacity-60">{m.mistake}</div>
                           <div className="text-slate-400">→</div>
                           <div className="text-emerald-600 font-medium">{m.correction}</div>
                         </div>
                       ))}
                     </div>
                   </div>

                   <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col justify-center relative overflow-hidden">
                     <div className="relative z-10">
                       <h3 className="font-bold text-blue-300 mb-2 uppercase text-xs tracking-widest">Pro Tip</h3>
                       <p className="font-serif text-lg leading-relaxed">"{infographic.proTip}"</p>
                     </div>
                     <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-blue-500 rounded-full opacity-20 blur-xl"></div>
                   </div>
                 </div>
               </div>
            </div>
          )}

          {mode === 'quiz' && quiz.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
              {quiz.map((q, qIdx) => (
                <div key={qIdx} className="space-y-4">
                  <h3 className="font-medium text-lg text-slate-900 flex items-start gap-3">
                    <span className="bg-slate-100 text-slate-500 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold">{qIdx + 1}</span>
                    {q.question}
                  </h3>
                  <div className="space-y-2 pl-11">
                    {q.options.map((opt, oIdx) => {
                      const isSelected = answers[qIdx] === oIdx;
                      const isCorrect = q.correctIndex === oIdx;
                      let btnClass = "w-full text-left px-4 py-3 rounded-xl border-2 transition-all flex items-center justify-between ";
                      
                      if (showResults) {
                        if (isCorrect) btnClass += "border-emerald-500 bg-emerald-50 text-emerald-900";
                        else if (isSelected && !isCorrect) btnClass += "border-red-500 bg-red-50 text-red-900";
                        else btnClass += "border-slate-100 text-slate-400 opacity-50";
                      } else {
                        if (isSelected) btnClass += "border-indigo-500 bg-indigo-50 text-indigo-900";
                        else btnClass += "border-slate-100 hover:border-indigo-200 hover:bg-slate-50";
                      }

                      return (
                        <button
                          key={oIdx}
                          onClick={() => handleQuizAnswer(qIdx, oIdx)}
                          className={btnClass}
                          disabled={showResults}
                        >
                          <span>{opt}</span>
                          {showResults && isCorrect && <Check className="w-5 h-5 text-emerald-600" />}
                          {showResults && isSelected && !isCorrect && <X className="w-5 h-5 text-red-600" />}
                        </button>
                      );
                    })}
                  </div>
                  {showResults && (
                    <div className="ml-11 bg-slate-50 p-4 rounded-lg text-sm text-slate-700 border-l-4 border-indigo-400">
                      <strong>Explicación: </strong> {q.explanation}
                    </div>
                  )}
                </div>
              ))}

              {!showResults ? (
                <button
                  onClick={finishQuiz}
                  disabled={Object.keys(answers).length !== quiz.length}
                  className="w-full py-4 bg-slate-900 text-white font-semibold rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-colors"
                >
                  Comprobar Respuestas
                </button>
              ) : (
                <div className="text-center p-4 bg-indigo-50 rounded-xl">
                  <p className="text-lg font-bold text-indigo-900">Puntuación: {calculateScore()} / {quiz.length}</p>
                  <p className="text-sm text-slate-600 mt-1">
                    {calculateScore() < quiz.length 
                      ? `Se han guardado ${quiz.length - calculateScore()} errores en tu Biblioteca para repasarlos.` 
                      : "¡Perfecto! Sigue así."}
                  </p>
                  <button onClick={handleLoadContent} className="mt-2 text-sm text-indigo-700 hover:underline font-bold">Jugar otra partida</button>
                </div>
              )}
            </div>
          )}

          {mode === 'formation' && formationExercises.length > 0 && (
            <div className="bg-black rounded-2xl shadow-2xl border border-green-900 p-8 space-y-8 font-mono relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none bg-[url('https://upload.wikimedia.org/wikipedia/commons/1/17/Matrix_code_green_on_black.svg')] bg-repeat"></div>
                
                <div className="relative z-10 text-green-500 text-center mb-8">
                    <h2 className="text-2xl font-bold tracking-widest uppercase border-b border-green-800 pb-4 inline-block">Protocolo: Word Formation</h2>
                    <p className="text-sm mt-2 text-green-700">Decodifica la raíz. Completa la secuencia.</p>
                </div>

                {formationExercises.map((ex, idx) => {
                   const isCorrect = textAnswers[idx]?.trim().toUpperCase() === ex.answer.toUpperCase();
                   
                   return (
                    <div key={idx} className="relative z-10 bg-gray-900/50 p-6 rounded-xl border border-green-900/30 flex flex-col md:flex-row gap-6 items-center">
                        <div className="flex-1 w-full text-lg text-green-100">
                            {ex.sentence.split('_____').map((part, i, arr) => (
                                <span key={i}>
                                    {part}
                                    {i < arr.length - 1 && (
                                        <input 
                                            type="text"
                                            value={textAnswers[idx] || ''}
                                            onChange={(e) => handleTextAnswer(idx, e.target.value)}
                                            disabled={showResults}
                                            className={`bg-black border-b-2 ${showResults ? (isCorrect ? 'border-green-500 text-green-400' : 'border-red-500 text-red-400') : 'border-green-700 text-white'} outline-none px-2 py-0 w-40 text-center uppercase font-bold transition-colors`}
                                        />
                                    )}
                                </span>
                            ))}
                        </div>
                        <div className="bg-green-900/20 px-4 py-2 rounded border border-green-800 text-green-400 font-bold tracking-widest">
                            {ex.root}
                        </div>
                        {showResults && (
                            <div className="text-sm">
                                {isCorrect ? <Check className="text-green-500" /> : (
                                    <span className="text-green-500 font-bold">{ex.answer}</span>
                                )}
                            </div>
                        )}
                    </div>
                   )
                })}

                {!showResults ? (
                <button
                  onClick={finishFormation}
                  className="relative z-10 w-full py-4 bg-green-700 hover:bg-green-600 text-black font-bold rounded-xl transition-colors uppercase tracking-widest shadow-[0_0_15px_rgba(22,163,74,0.5)]"
                >
                  Ejecutar Programa
                </button>
              ) : (
                <div className="relative z-10 text-center p-4 bg-green-900/20 border border-green-800 rounded-xl">
                  <p className="text-lg font-bold text-green-400">Secuencia completada: {calculateFormationScore()} / {formationExercises.length}</p>
                  <button onClick={handleLoadContent} className="mt-2 text-sm text-green-600 hover:text-green-400 uppercase">Reiniciar sistema</button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Grammar;
