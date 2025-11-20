
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { ChatMessage } from '../types';
import ReactMarkdown from 'react-markdown';
import { Send, Bot, User, Anchor, Volume2 } from 'lucide-react';

const Tutor: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "¡Hola! Soy tu Tutor personal. Preparar el C1 es como navegar el Grand Line. ¿En qué aventura nos embarcamos hoy?",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const context = messages.slice(-5).map(m => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text}`).join('\n');
      const prompt = `
        Eres un tutor experto en preparación para Cambridge C1 Advanced. Tu objetivo es ayudar al estudiante a aprobar.
        Sé alentador pero corrige errores cortésmente. Usa vocabulario sofisticado en inglés cuando hables en inglés.
        Si es relevante, puedes usar alguna metáfora ligera de aventura o navegación (estilo One Piece), pero mantén el foco en el inglés.
        
        Conversación previa:
        ${context}
        
        Student: ${userMsg.text}
        Tutor:
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text || "El Den Den Mushi no responde...",
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  const playAudio = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    // Try to detect if text is mostly English or Spanish to set lang
    // Simple heuristic: contains common english words
    if (text.includes(' the ') || text.includes(' is ') || text.includes(' and ')) {
       utterance.lang = 'en-GB';
    } else {
       utterance.lang = 'es-ES';
    }
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-4rem)] flex flex-col space-y-4 pb-4">
      {/* Adventure Theme Header */}
      <div className="relative h-32 rounded-2xl overflow-hidden shadow-md flex-shrink-0">
        <img 
          src="https://images.unsplash.com/photo-1500514969906-fe245abd935b?q=80&w=2000&auto=format&fit=crop" 
          alt="Adventure Sea" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-sky-900/80 to-transparent flex items-center px-8">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-sky-500/20 backdrop-blur rounded-lg text-sky-100 border border-sky-500/30">
                <Anchor className="w-6 h-6" />
             </div>
             <div>
                <h2 className="text-2xl font-serif font-bold text-white">Prof. Gemini</h2>
                <p className="text-sky-200 text-sm">Tu nakama para conquistar el examen.</p>
             </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-slate-200 text-slate-600' : 'bg-sky-100 text-sky-600'}`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed shadow-sm group relative ${
                msg.role === 'user' 
                  ? 'bg-slate-800 text-white rounded-tr-none' 
                  : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
              }`}>
                <ReactMarkdown>{msg.text}</ReactMarkdown>
                
                {msg.role === 'model' && (
                    <button 
                        onClick={() => playAudio(msg.text)}
                        className="absolute -bottom-6 left-0 text-slate-400 hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                    >
                        <Volume2 className="w-4 h-4" />
                    </button>
                )}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-4">
               <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center"><Bot className="w-4 h-4" /></div>
               <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 flex gap-1 items-center">
                 <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                 <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                 <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></span>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-white border-t border-slate-100">
          <div className="relative flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Pregunta sobre gramática, vocabulario o consejos..."
              className="w-full pl-4 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none transition-all"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="absolute right-2 p-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 disabled:opacity-50 transition-colors shadow-md"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tutor;
