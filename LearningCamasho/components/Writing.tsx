import React, { useState } from 'react';
import { gradeWriting } from '../services/geminiService';
import { WritingFeedback } from '../types';
import ReactMarkdown from 'react-markdown';
import { Send, FileText, AlertTriangle, CheckCircle, Award, ChevronDown, ChevronUp, Trophy } from 'lucide-react';

const Writing: React.FC = () => {
  const [text, setText] = useState('');
  const [type, setType] = useState('Essay');
  const [feedback, setFeedback] = useState<WritingFeedback | null>(null);
  const [isGrading, setIsGrading] = useState(false);
  const [showCorrection, setShowCorrection] = useState(false);

  const types = ["Essay", "Report", "Review", "Proposal", "Formal Letter"];

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setIsGrading(true);
    setFeedback(null);
    setShowCorrection(false);
    try {
      const result = await gradeWriting(text, type);
      setFeedback(result);
    } finally {
      setIsGrading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Sports Theme Header */}
      <div className="relative h-48 rounded-2xl overflow-hidden shadow-lg">
        <img 
          src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=2000&auto=format&fit=crop" 
          alt="Sports Training" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-orange-900/90 to-transparent flex flex-col justify-end p-8">
          <div className="flex items-center gap-3 mb-2">
             <div className="p-2 bg-orange-500/20 backdrop-blur rounded-lg text-orange-200 border border-orange-500/30">
                <Trophy className="w-6 h-6" />
             </div>
             <h2 className="text-3xl font-serif font-bold text-white">Writing Lab</h2>
          </div>
          <p className="text-slate-200 max-w-xl">Entrena como un atleta. Feedback instantáneo para mejorar tu rendimiento en el día del partido (Examen).</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-16rem)]">
        {/* Input Section */}
        <div className="flex flex-col space-y-4 h-full">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {types.map(t => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  type === t ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Pega tu ${type} aquí... (aprox 220-260 palabras para C1)`}
            className="flex-1 w-full p-6 rounded-2xl border border-slate-200 bg-white focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none resize-none shadow-sm text-slate-700 leading-relaxed font-serif"
          />

          <button
            onClick={handleSubmit}
            disabled={isGrading || !text}
            className="w-full py-4 bg-orange-600 text-white font-bold rounded-xl hover:bg-orange-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-orange-200"
          >
            {isGrading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analizando rendimiento...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Evaluar Texto
              </>
            )}
          </button>
        </div>

        {/* Feedback Section */}
        <div className="h-full overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50/50 p-1">
          {!feedback && !isGrading && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
              <FileText className="w-16 h-16 mb-4 opacity-20" />
              <p>Envía tu redacción para recibir una evaluación detallada basada en la escala C1.</p>
            </div>
          )}

          {isGrading && (
            <div className="h-full flex flex-col items-center justify-center space-y-6">
              <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
              <div className="text-center">
                <p className="text-slate-800 font-medium">El Entrenador AI está revisando...</p>
                <p className="text-slate-500 text-sm">Analizando táctica y ejecución...</p>
              </div>
            </div>
          )}

          {feedback && (
            <div className="space-y-4 p-4">
              {/* Score Card */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-slate-500 text-sm uppercase font-bold">Puntuación Estimada</p>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-4xl font-bold ${feedback.score >= 15 ? 'text-emerald-600' : feedback.score >= 12 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {feedback.score}
                    </span>
                    <span className="text-slate-400">/20</span>
                  </div>
                </div>
                <Award className={`w-12 h-12 ${feedback.score >= 15 ? 'text-emerald-100 text-emerald-500' : 'text-slate-100 text-slate-400'}`} />
              </div>

              {/* Analysis */}
              <div className="grid grid-cols-1 gap-4">
                <div className="bg-emerald-50 p-5 rounded-xl border border-emerald-100">
                  <h3 className="text-emerald-800 font-bold flex items-center gap-2 mb-3">
                    <CheckCircle className="w-5 h-5" /> Puntos Fuertes
                  </h3>
                  <ul className="list-disc list-inside space-y-1 text-emerald-900 text-sm">
                    {feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>

                <div className="bg-amber-50 p-5 rounded-xl border border-amber-100">
                  <h3 className="text-amber-800 font-bold flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-5 h-5" /> Áreas de Mejora
                  </h3>
                  <ul className="list-disc list-inside space-y-1 text-amber-900 text-sm">
                    {feedback.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              </div>

              {/* Advice */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <h3 className="font-bold text-slate-800 mb-2">Nota del Entrenador</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{feedback.generalAdvice}</p>
              </div>

              {/* Interactive Correction */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <button 
                  onClick={() => setShowCorrection(!showCorrection)}
                  className="w-full p-4 flex items-center justify-between bg-slate-50 hover:bg-slate-100 transition-colors"
                >
                  <span className="font-bold text-slate-700">Ver Modelo de Respuesta C1</span>
                  {showCorrection ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
                </button>
                
                {showCorrection && (
                  <div className="p-6 prose prose-sm prose-slate max-w-none bg-white border-t border-slate-100">
                    <ReactMarkdown>{feedback.correction}</ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Writing;