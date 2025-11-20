import React, { useState } from 'react';
import { generateStudyPlan } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { Calendar, Clock, Target, Zap, Map as MapIcon } from 'lucide-react';

const StudyPlan: React.FC = () => {
  const [hours, setHours] = useState('1');
  const [weakness, setWeakness] = useState('Use of English');
  const [plan, setPlan] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const profile = `Disponibilidad: ${hours} hora(s) al día. Punto débil: ${weakness}.`;
      const result = await generateStudyPlan(profile);
      setPlan(result);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Scout/Camping Theme Header */}
      <div className="relative h-40 rounded-2xl overflow-hidden shadow-lg">
        <img 
          src="https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?q=80&w=2000&auto=format&fit=crop" 
          alt="Camping Map" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-green-900/90 to-transparent flex flex-col justify-end p-8">
          <div className="flex items-center gap-3 mb-2">
             <div className="p-2 bg-green-500/20 backdrop-blur rounded-lg text-green-200 border border-green-500/30">
                <MapIcon className="w-6 h-6" />
             </div>
             <h2 className="text-3xl font-serif font-bold text-white">Plan de Ruta</h2>
          </div>
          <p className="text-slate-200 max-w-xl">Siempre listos. Traza tu mapa hacia el éxito con una planificación estratégica.</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2"><Clock className="w-4 h-4"/> Horas diarias</label>
          <select 
            value={hours} 
            onChange={(e) => setHours(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="0.5">30 minutos</option>
            <option value="1">1 hora</option>
            <option value="2">2 horas</option>
            <option value="3">3+ horas</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2"><Target className="w-4 h-4"/> Punto Débil</label>
          <select 
            value={weakness} 
            onChange={(e) => setWeakness(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="Use of English">Use of English (Grammar)</option>
            <option value="Reading">Reading Comprehension</option>
            <option value="Writing">Writing (Essays/Reports)</option>
            <option value="Listening">Listening</option>
            <option value="Speaking">Speaking</option>
          </select>
        </div>
        <div className="flex items-end">
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full py-3 bg-green-700 text-white font-bold rounded-xl hover:bg-green-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-green-200"
          >
            {isLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Zap className="w-4 h-4" />}
            Generar Plan
          </button>
        </div>
      </div>

      {plan && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 prose prose-slate max-w-none prose-headings:font-serif prose-li:marker:text-green-500">
          <ReactMarkdown>{plan}</ReactMarkdown>
        </div>
      )}
    </div>
  );
};

export default StudyPlan;