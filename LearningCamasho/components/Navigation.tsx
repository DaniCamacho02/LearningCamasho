import React from 'react';
import { AppView } from '../types';
import { BookOpen, PenTool, MessageSquare, LayoutDashboard, BrainCircuit, Calendar, Layers, Library } from 'lucide-react';

interface NavigationProps {
  currentView: AppView;
  setView: (view: AppView) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  const navItems = [
    { view: AppView.DASHBOARD, label: 'Inicio', icon: LayoutDashboard },
    { view: AppView.LIBRARY, label: 'Mi Biblioteca', icon: Library },
    { view: AppView.STUDY_PLAN, label: 'Plan de Estudio', icon: Calendar },
    { view: AppView.VOCABULARY, label: 'Vocabulario Pro', icon: BookOpen },
    { view: AppView.PHRASAL_VERBS, label: 'Phrasal Verbs', icon: Layers },
    { view: AppView.GRAMMAR, label: 'Gramática Maestra', icon: BrainCircuit },
    { view: AppView.WRITING, label: 'Writing Lab', icon: PenTool },
    { view: AppView.TUTOR, label: 'Tutor IA', icon: MessageSquare },
  ];

  return (
    <aside className="w-20 lg:w-64 bg-slate-900 text-white flex flex-col flex-shrink-0 transition-all duration-300 h-screen sticky top-0">
      <div className="p-4 lg:p-6 flex items-center justify-center lg:justify-start gap-3 border-b border-slate-800">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-lg font-bold shadow-lg shadow-blue-500/30">C1</div>
        <span className="font-serif text-xl font-bold hidden lg:block tracking-tight">Nexus AI</span>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto scrollbar-hide">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.view;
          return (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-200 group ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-blue-300'
              }`}
            >
              <Icon className={`w-6 h-6 ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-blue-300'}`} />
              <span className="hidden lg:block font-medium text-sm">{item.label}</span>
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white hidden lg:block" />}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800 rounded-xl p-3 lg:p-4">
          <p className="text-xs text-slate-400 hidden lg:block mb-2">Meta Actual</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-full bg-blue-500 rounded-full h-8"></div>
            <div className="hidden lg:block">
              <p className="text-sm font-bold">C1 Advanced</p>
              <p className="text-xs text-slate-500">Preparación</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Navigation;