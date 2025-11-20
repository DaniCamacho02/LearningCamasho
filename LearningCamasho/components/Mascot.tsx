import React, { useState, useEffect, useRef } from 'react';
import { X, HelpCircle, Smile, Lightbulb } from 'lucide-react';
import { getMascotComment } from '../services/geminiService';
import { AppView } from '../types';

interface MascotProps {
  currentView: AppView;
}

const Mascot: React.FC<MascotProps> = ({ currentView }) => {
  const [message, setMessage] = useState("¿Qué pasa, futuro suspenso?");
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const randomTalkRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- Random Talking Logic ---
  useEffect(() => {
    // Clear previous interval if any
    if (randomTalkRef.current) clearInterval(randomTalkRef.current);

    randomTalkRef.current = setInterval(async () => {
      // 15% chance to talk every 45 seconds if menu isn't open AND bubble isn't already open
      if (!isMenuOpen && !isOpen && Math.random() < 0.15) {
        const comment = await getMascotComment(currentView, 'reaction');
        showMessage(comment, true); // Auto close enabled for random talk
      }
    }, 45000);

    return () => {
      if (randomTalkRef.current) clearInterval(randomTalkRef.current);
    };
  }, [currentView, isMenuOpen, isOpen]);

  // --- View Change Reaction ---
  useEffect(() => {
    const fetchInitial = async () => {
      const comment = await getMascotComment(currentView, 'reaction');
      showMessage(comment, true);
    };
    // Slight delay on view mount
    const t = setTimeout(fetchInitial, 2000);
    return () => clearTimeout(t);
  }, [currentView]);

  const showMessage = (text: string, autoClose: boolean) => {
    setMessage(text);
    setIsOpen(true);
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 500);

    // Clear existing timer
    if (timerRef.current) clearTimeout(timerRef.current);

    // Only set auto-close timer if requested
    if (autoClose) {
      timerRef.current = setTimeout(() => {
        if (!isMenuOpen) setIsOpen(false);
      }, 6000);
    }
  };

  const handleInteraction = async (type: 'help' | 'joke' | 'reaction') => {
    setIsLoading(true);
    // Keep bubble open while loading, clear any auto-close timers
    if (timerRef.current) clearTimeout(timerRef.current);
    
    const text = await getMascotComment(currentView, type);
    setMessage(text);
    setIsLoading(false);
    
    // Do NOT set a timer. User initiated this, so it stays until they close it.
  };

  const toggleMenu = () => {
    if (isMenuOpen) {
        setIsMenuOpen(false);
        setIsOpen(false);
    } else {
        setIsMenuOpen(true);
        setIsOpen(true);
        setMessage("¿Qué quieres? No tengo todo el día.");
        // Clear timer so it stays open while menu is open
        if (timerRef.current) clearTimeout(timerRef.current);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
      
      {/* Speech Bubble */}
      <div className={`pointer-events-auto mb-4 bg-slate-900 text-white p-4 rounded-2xl rounded-br-none shadow-xl w-[280px] transition-all duration-300 origin-bottom-right ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-75 translate-y-4'} relative`}>
        <button 
          onClick={() => { setIsOpen(false); setIsMenuOpen(false); }}
          className="absolute -top-2 -left-2 bg-red-600 rounded-full p-1 hover:bg-red-700 z-10"
        >
          <X className="w-3 h-3 text-white" />
        </button>
        
        <div className="min-h-[40px] flex items-center">
            {isLoading ? (
                <div className="flex gap-1 items-center">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                </div>
            ) : (
                <p className="text-sm font-medium leading-relaxed font-serif italic">"{message}"</p>
            )}
        </div>

        {/* Menu Actions */}
        {isMenuOpen && (
            <div className="mt-4 grid grid-cols-3 gap-2 pt-3 border-t border-slate-700">
                <button onClick={() => handleInteraction('help')} className="flex flex-col items-center gap-1 p-1 hover:bg-slate-800 rounded text-xs text-slate-300 hover:text-white transition-colors">
                    <HelpCircle className="w-4 h-4 text-blue-400" /> Ayuda
                </button>
                <button onClick={() => handleInteraction('reaction')} className="flex flex-col items-center gap-1 p-1 hover:bg-slate-800 rounded text-xs text-slate-300 hover:text-white transition-colors">
                    <Lightbulb className="w-4 h-4 text-yellow-400" /> Consejo
                </button>
                <button onClick={() => handleInteraction('joke')} className="flex flex-col items-center gap-1 p-1 hover:bg-slate-800 rounded text-xs text-slate-300 hover:text-white transition-colors">
                    <Smile className="w-4 h-4 text-pink-400" /> Chiste
                </button>
            </div>
        )}

        {/* Triangle */}
        <div className="absolute -bottom-2 right-4 w-4 h-4 bg-slate-900 transform rotate-45"></div>
      </div>

      {/* Avatar Button */}
      <button
        onClick={toggleMenu}
        className={`pointer-events-auto w-14 h-14 md:w-16 md:h-16 bg-red-600 rounded-full shadow-lg shadow-red-500/40 flex items-center justify-center hover:scale-110 hover:bg-red-700 transition-all active:scale-95 border-4 border-slate-900 ${isAnimating ? 'animate-bounce' : ''}`}
        title="Pool-E"
      >
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-full">
             {/* Deadpool-ish Mask CSS Art */}
             <div className="absolute inset-0 bg-red-600"></div>
             {/* Black patches */}
             <div className="absolute top-1/2 left-1/4 w-3 h-5 bg-slate-900 -translate-y-1/2 -translate-x-1/2 rotate-12 rounded-full"></div>
             <div className="absolute top-1/2 right-1/4 w-3 h-5 bg-slate-900 -translate-y-1/2 translate-x-1/2 -rotate-12 rounded-full"></div>
             {/* Eyes */}
             <div className="absolute top-1/2 left-1/4 w-1.5 h-1.5 bg-white -translate-y-1/2 -translate-x-1/2 rounded-full animate-pulse"></div>
             <div className="absolute top-1/2 right-1/4 w-1.5 h-1.5 bg-white -translate-y-1/2 translate-x-1/2 rounded-full animate-pulse"></div>
        </div>
      </button>
    </div>
  );
};

export default Mascot;