import React, { useState } from 'react';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import Vocabulary from './components/Vocabulary';
import Grammar from './components/Grammar';
import Writing from './components/Writing';
import Tutor from './components/Tutor';
import StudyPlan from './components/StudyPlan';
import PhrasalVerbs from './components/PhrasalVerbs';
import Library from './components/Library';
import Mascot from './components/Mascot';
import { AppView } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);

  const renderView = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard setView={setCurrentView} />;
      case AppView.VOCABULARY:
        return <Vocabulary />;
      case AppView.PHRASAL_VERBS:
        return <PhrasalVerbs />;
      case AppView.GRAMMAR:
        return <Grammar />;
      case AppView.WRITING:
        return <Writing />;
      case AppView.STUDY_PLAN:
        return <StudyPlan />;
      case AppView.TUTOR:
        return <Tutor />;
      case AppView.LIBRARY:
        return <Library />;
      default:
        return <Dashboard setView={setCurrentView} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navigation currentView={currentView} setView={setCurrentView} />
      
      <main className="flex-1 p-4 lg:p-8 overflow-x-hidden h-screen overflow-y-auto scrollbar-hide relative">
        <div className="max-w-7xl mx-auto">
          {renderView()}
        </div>
      </main>

      <Mascot currentView={currentView} />
    </div>
  );
};

export default App;