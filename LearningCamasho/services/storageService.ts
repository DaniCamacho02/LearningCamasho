
import { VocabCard, QuizMistake } from "../types";
import { GrammarInfographic } from "./geminiService";

const KEYS = {
  VOCAB: 'c1_nexus_vocab_library',
  GRAMMAR: 'c1_nexus_grammar_library',
  MISTAKES: 'c1_nexus_mistakes',
  STATS: 'c1_nexus_stats',
  XP: 'c1_nexus_xp',
  LAST_VISIT: 'c1_nexus_last_visit'
};

export const StorageService = {
  // --- VOCABULARY ---
  saveVocabCard: (card: VocabCard) => {
    const current = StorageService.getVocabLibrary();
    // Avoid duplicates based on word
    if (!current.find(c => c.word.toLowerCase() === card.word.toLowerCase())) {
      const updated = [card, ...current];
      localStorage.setItem(KEYS.VOCAB, JSON.stringify(updated));
      StorageService.addXP(5); // XP reward
    }
  },

  removeVocabCard: (word: string) => {
    const current = StorageService.getVocabLibrary();
    const updated = current.filter(c => c.word.toLowerCase() !== word.toLowerCase());
    localStorage.setItem(KEYS.VOCAB, JSON.stringify(updated));
  },

  getVocabLibrary: (): VocabCard[] => {
    const data = localStorage.getItem(KEYS.VOCAB);
    return data ? JSON.parse(data) : [];
  },

  isVocabSaved: (word: string): boolean => {
    const current = StorageService.getVocabLibrary();
    return current.some(c => c.word.toLowerCase() === word.toLowerCase());
  },

  // --- GRAMMAR ---
  saveGrammarInfographic: (item: GrammarInfographic) => {
    const current = StorageService.getGrammarLibrary();
    if (!current.find(c => c.title === item.title)) {
      const updated = [item, ...current];
      localStorage.setItem(KEYS.GRAMMAR, JSON.stringify(updated));
      StorageService.addXP(15); // XP reward
    }
  },

  removeGrammarInfographic: (title: string) => {
    const current = StorageService.getGrammarLibrary();
    const updated = current.filter(c => c.title !== title);
    localStorage.setItem(KEYS.GRAMMAR, JSON.stringify(updated));
  },

  getGrammarLibrary: (): GrammarInfographic[] => {
    const data = localStorage.getItem(KEYS.GRAMMAR);
    return data ? JSON.parse(data) : [];
  },

  isGrammarSaved: (title: string): boolean => {
    const current = StorageService.getGrammarLibrary();
    return current.some(c => c.title === title);
  },

  // --- MISTAKES ---
  saveMistake: (mistake: QuizMistake) => {
    const current = StorageService.getMistakes();
    // Check if this question is already saved to avoid duplicates
    if (!current.find(m => m.question === mistake.question)) {
      const updated = [mistake, ...current];
      localStorage.setItem(KEYS.MISTAKES, JSON.stringify(updated));
    }
  },

  getMistakes: (): QuizMistake[] => {
    const data = localStorage.getItem(KEYS.MISTAKES);
    return data ? JSON.parse(data) : [];
  },

  removeMistake: (questionText: string) => {
    const current = StorageService.getMistakes();
    const updated = current.filter(m => m.question !== questionText);
    localStorage.setItem(KEYS.MISTAKES, JSON.stringify(updated));
  },

  // --- GAMIFICATION (XP) ---
  getXP: (): number => {
    const xp = localStorage.getItem(KEYS.XP);
    return xp ? parseInt(xp, 10) : 0;
  },

  addXP: (amount: number) => {
    const current = StorageService.getXP();
    const newTotal = current + amount;
    localStorage.setItem(KEYS.XP, newTotal.toString());
    
    // Dispatch event to update UI instantly
    window.dispatchEvent(new Event('xp-update'));
  },

  getLevel: (): { level: number, progress: number, nextLevelXp: number } => {
    const xp = StorageService.getXP();
    // Simple formula: Level 1 = 0-500, Level 2 = 500-1200, etc.
    // Let's simplify: Level = floor(xp / 500) + 1
    const level = Math.floor(xp / 500) + 1;
    const currentLevelBase = (level - 1) * 500;
    const nextLevelBase = level * 500;
    const progress = ((xp - currentLevelBase) / 500) * 100;
    
    return { level, progress, nextLevelXp: nextLevelBase };
  },

  checkDailyLogin: () => {
    const lastVisit = localStorage.getItem(KEYS.LAST_VISIT);
    const today = new Date().toDateString();
    
    if (lastVisit !== today) {
      StorageService.addXP(20); // Daily Bonus
      localStorage.setItem(KEYS.LAST_VISIT, today);
      return true;
    }
    return false;
  }
};
