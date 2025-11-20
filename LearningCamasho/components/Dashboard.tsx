
import React, { useEffect, useState } from 'react';
import { getDailyTip } from '../services/geminiService';
import { StorageService } from '../services/storageService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Trophy, Flame, Target, Clock, ArrowRight, Calendar, Zap } from 'lucide-react';
import { AppView } from '../types';

interface DashboardProps {
  setView: (view: AppView) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setView }) => {
  const [tip, setTip] = useState("Cargando consejo diario...");
  const [stats, setStats] = useState({ xp: 0, level: 1, progress: 0, nextLevel: 500, vocabCount: 0 });
  
  const updateStats = () => {
    const xp = StorageService.getXP();
    const { level, progress, nextLevelXp } = StorageService.getLevel();
    const vocab = StorageService.getVocabLibrary().length;
    setStats({ xp, level, progress, nextLevel: nextLevelXp, vocabCount: vocab });
  };

  useEffect(() => {
    getDailyTip().then(setTip);
    StorageService.checkDailyLogin();
    updateStats();

    const handleXPUpdate = () => updateStats();
    window.addEventListener('xp-update', handleXPUpdate);
    return () => window.removeEventListener('xp-update', handleXPUpdate);
  }, []);

  const activityData = [
    { name: 'Lun', score: 65 },
    { name: 'Mar', score: 59 },
    { name: 'Mié', score: 80 },
    { name: 'Jue', score: 81 },
    { name: 'Vie', score: 56 },
    { name: 'Sáb', score: 90 },
    { name: 'Dom', score: 75 },
  ];

  const skillData = [
    { name: 'Reading', val: 75 },
    { name: 'Use of Eng', val: 60 },
    { name: 'Writing', val: 85 },
    { name: 'Listening', val: 70 },
    { name: 'Speaking', val: 80 },
  ];

  return (
    <div className="space-y-8">
      {/* Header & Daily Tip with Superhero Theme */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 rounded-2xl overflow-hidden shadow-xl shadow-blue-500/20 relative group">
          {/* Background Image - Superhero/Comic style */}
          <div className="absolute inset-0">
            <img 
              src="https://images.unsplash.com/photo-1565494727566-67e8d72c1c30?q=80&w=1000&auto=format&fit=crop" 
              alt="Superhero Background" 
              className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent"></div>
          </div>

          <div className="relative z-10 p-8 h-full flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <h1 className="text-3xl font-serif font-bold mb-2 text-white">Hola, Héroe.</h1>
                <div className="bg-blue-600 px-3 py-1 rounded-full text-white text-xs font-bold uppercase tracking-wider shadow-lg animate-pulse">
                   Nivel {stats.level}
                </div>
              </div>
              <p className="text-blue-200 mb-6 max-w-lg">XP Actual: <span className="font-mono text-white font-bold">{stats.xp}</span>. Siguiente nivel en {stats.nextLevel - stats.xp} XP.</p>
              
              {/* Level Progress Bar */}
              <div className="w-full max-w-md h-2 bg-slate-700 rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-1000" 
                   style={{ width: `${stats.progress}%` }}
                 ></div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 mt-6">
              <div className="flex items-center gap-2 mb-1">
                <Flame className="w-4 h-4 text-yellow-300" />
                <span className="text-xs font-bold uppercase tracking-wider text-blue-200">Consejo Diario</span>
              </div>
              <p className="text-lg font-medium leading-snug italic text-white">"{tip}"</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
             {/* Rubik's cube abstract representation */}
             <div className="grid grid-cols-2 gap-1">
                <div className="w-8 h-8 bg-slate-900"></div>
                <div className="w-8 h-8 bg-slate-900"></div>
                <div className="w-8 h-8 bg-slate-900"></div>
                <div className="w-8 h-8 bg-slate-900"></div>
             </div>
          </div>

          <div>
            <h3 className="text-slate-500 font-medium text-sm uppercase mb-4">Estadísticas Rápidas</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-amber-100 text-amber-600 rounded-lg"><Zap className="w-5 h-5" /></div>
                   <span className="text-slate-700 font-medium">XP Total</span>
                </div>
                <span className="text-xl font-bold text-slate-900">{stats.xp}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><Target className="w-5 h-5" /></div>
                   <span className="text-slate-700 font-medium">Palabras</span>
                </div>
                <span className="text-xl font-bold text-slate-900">{stats.vocabCount}</span>
              </div>
            </div>
          </div>
          <button onClick={() => setView(AppView.STUDY_PLAN)} className="w-full mt-4 py-3 bg-slate-50 hover:bg-slate-100 text-slate-600 font-medium rounded-xl transition-colors text-sm flex items-center justify-center gap-2">
            <Calendar className="w-4 h-4" /> Ver Plan de Estudio
          </button>
        </div>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div onClick={() => setView(AppView.VOCABULARY)} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 cursor-pointer transition-all group">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">Vocabulario Pro</h3>
          <p className="text-sm text-slate-500 mb-4">Genera sets de 40 palabras.</p>
          <div className="flex items-center text-blue-600 text-sm font-bold">Comenzar <ArrowRight className="w-4 h-4 ml-1" /></div>
        </div>

        <div onClick={() => setView(AppView.WRITING)} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md hover:border-pink-300 cursor-pointer transition-all group">
          <div className="w-12 h-12 bg-pink-50 text-pink-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Flame className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">Writing Lab</h3>
          <p className="text-sm text-slate-500 mb-4">Corrección instantánea de Essays.</p>
          <div className="flex items-center text-pink-600 text-sm font-bold">Comenzar <ArrowRight className="w-4 h-4 ml-1" /></div>
        </div>

        <div onClick={() => setView(AppView.GRAMMAR)} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md hover:border-purple-300 cursor-pointer transition-all group">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Trophy className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">Gramática C1</h3>
          <p className="text-sm text-slate-500 mb-4">Domina estructuras complejas.</p>
          <div className="flex items-center text-purple-600 text-sm font-bold">Comenzar <ArrowRight className="w-4 h-4 ml-1" /></div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Rendimiento Semanal</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}} />
                <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={3} dot={{r: 4, fill: '#2563eb'}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Desglose de Habilidades</h3>
           <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 13, fontWeight: 500}} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
                <Bar dataKey="val" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} background={{ fill: '#f1f5f9' }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
