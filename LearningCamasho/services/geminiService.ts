
import { GoogleGenAI, Type } from "@google/genai";
import { VocabCard, QuizQuestion, WritingFeedback, WordFormationExercise } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- VOCABULARY GENERATION ---

export const generateVocabList = async (topic: string): Promise<VocabCard[]> => {
  const ai = getAI();
  // Increased to 40 words as requested.
  const prompt = `Genera una lista de EXACTAMENTE 40 palabras de vocabulario avanzado en inglés (Nivel C1/C2) relacionadas con el tema: "${topic}".
  
  Requisitos:
  1. Las definiciones deben estar en ESPAÑOL.
  2. Los ejemplos deben estar en INGLÉS.
  3. Incluye colocaciones (collocations) y sinónimos.
  4. Enfócate en vocabulario útil para el 'Reading' y 'Use of English' de Cambridge.
  5. Devuelve SOLO el JSON raw, sin bloques de markdown ni explicaciones.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        maxOutputTokens: 8192, 
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              definition: { type: Type.STRING, description: "Definición en Español" },
              example: { type: Type.STRING, description: "Ejemplo en Inglés" },
              synonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
              collocations: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["word", "definition", "example", "synonyms", "collocations"],
          },
        },
      },
    });

    let text = response.text;
    if (!text) return [];
    
    // Clean Markdown code blocks if present to prevent JSON parse errors
    text = text.replace(/```json|```/g, '').trim();
    
    return JSON.parse(text) as VocabCard[];
  } catch (error) {
    console.error("Error generating vocab:", error);
    return [];
  }
};

// --- PHRASAL VERBS ---

export const generatePhrasalVerbs = async (particleOrTopic: string): Promise<VocabCard[]> => {
  const ai = getAI();
  const prompt = `Genera una lista de 15 Phrasal Verbs esenciales para el C1 Cambridge basados en: "${particleOrTopic}".
  
  Requisitos:
  1. Definiciones en ESPAÑOL explicando el matiz.
  2. Ejemplos claros en INGLÉS.
  3. Indica si es separable/inseparable en la definición si es relevante.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING, description: "The Phrasal Verb" },
              definition: { type: Type.STRING, description: "Significado en Español" },
              example: { type: Type.STRING },
              synonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
              collocations: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Grammar patterns or common objects" },
            },
            required: ["word", "definition", "example", "synonyms", "collocations"],
          },
        },
      },
    });

    let text = response.text;
    if (!text) return [];
    text = text.replace(/```json|```/g, '').trim();
    
    return JSON.parse(text) as VocabCard[];
  } catch (error) {
    console.error("Error generating phrasals:", error);
    return [];
  }
};

// --- GRAMMAR EXPLANATION & QUIZ ---

export interface GrammarInfographic {
  title: string;
  concept: string;
  structure: Array<{ label: string; formula: string }>;
  examples: Array<{ context: string; sentence: string }>;
  commonMistakes: Array<{ mistake: string; correction: string }>;
  proTip: string;
}

export const explainGrammarPoint = async (topic: string): Promise<GrammarInfographic | null> => {
  const ai = getAI();
  const prompt = `Crea una Infografía Didáctica estructurada sobre gramática inglesa nivel C1. Tema: "${topic}".
  
  Devuelve un JSON con la estructura para pintar un "Cuadro" o "Poster" de estudio.
  
  Campos requeridos:
  - title: Título del tema.
  - concept: Explicación breve y clara en ESPAÑOL (máx 2 frases).
  - structure: Array de fórmulas o estructuras (ej: "Sujeto + Had + Participio"). Label es el nombre (Afirmativa, Negativa) y Formula la estructura.
  - examples: Array de ejemplos clave en INGLÉS con breve contexto en ESPAÑOL.
  - commonMistakes: Errores comunes de estudiantes hispanohablantes.
  - proTip: Un consejo avanzado "estilo examinador" en ESPAÑOL.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            concept: { type: Type.STRING },
            structure: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT, 
                properties: { label: { type: Type.STRING }, formula: { type: Type.STRING } } 
              } 
            },
            examples: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: { context: { type: Type.STRING }, sentence: { type: Type.STRING } }
              }
            },
            commonMistakes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: { mistake: { type: Type.STRING }, correction: { type: Type.STRING } }
              }
            },
            proTip: { type: Type.STRING }
          },
          required: ["title", "concept", "structure", "examples", "commonMistakes", "proTip"]
        },
      },
    });
    
    let text = response.text;
    if (!text) return null;
    text = text.replace(/```json|```/g, '').trim();
    
    return JSON.parse(text) as GrammarInfographic;
  } catch (error) {
    console.error("Error explaining grammar:", error);
    return null;
  }
};

export const generateGrammarQuiz = async (topic: string): Promise<QuizQuestion[]> => {
  const ai = getAI();
  const prompt = `Crea un quiz de 10 preguntas tipo test para estudiantes de nivel C1 sobre: "${topic}".
  
  Requisitos:
  - Las preguntas deben ser difíciles (trucos, excepciones, matices sutiles).
  - Explicación detallada de la respuesta correcta en ESPAÑOL.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING, description: "Explicación en Español" },
            },
            required: ["question", "options", "correctIndex", "explanation"],
          },
        },
      },
    });

    let text = response.text;
    if (!text) return [];
    text = text.replace(/```json|```/g, '').trim();
    return JSON.parse(text) as QuizQuestion[];
  } catch (error) {
    console.error("Error generating quiz:", error);
    return [];
  }
};

// --- WORD FORMATION (USE OF ENGLISH PART 3) ---

export const generateWordFormation = async (): Promise<WordFormationExercise[]> => {
  const ai = getAI();
  const prompt = `Genera 5 ejercicios de 'Word Formation' (Use of English Part 3) nivel C1 Cambridge.
  
  Formato:
  Debes proveer una frase con un hueco y la palabra raíz.
  Ejemplo: Sentence: "Her _____ was totally unexpected." Root: "ARRIVE" Answer: "ARRIVAL"
  
  Usa prefijos y sufijos complejos (e.g., UNRELIABLE, DISOBEDIENCE, SHORTAGE).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              sentence: { type: Type.STRING },
              root: { type: Type.STRING },
              answer: { type: Type.STRING },
            },
            required: ["sentence", "root", "answer"],
          },
        },
      },
    });

    let text = response.text;
    if (!text) return [];
    text = text.replace(/```json|```/g, '').trim();
    return JSON.parse(text) as WordFormationExercise[];
  } catch (error) {
    console.error("Error generating word formation:", error);
    return [];
  }
};


// --- WRITING FEEDBACK ---

export const gradeWriting = async (text: string, type: string): Promise<WritingFeedback | null> => {
  const ai = getAI();
  const prompt = `Actúa como un examinador estricto de Cambridge C1. Evalúa el siguiente texto (${type}).
  
  Texto:
  """
  ${text}
  """

  Requisitos:
  1. Proporciona el feedback en ESPAÑOL.
  2. Evalúa: Contenido, Logro Comunicativo, Organización y Lenguaje.
  3. Proporciona una versión corregida y mejorada (Correction) en INGLÉS (nivel C1/C2).
  4. Score sobre 20.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            correction: { type: Type.STRING, description: "Versión mejorada en Inglés" },
            generalAdvice: { type: Type.STRING, description: "Consejo general en Español" },
          },
          required: ["score", "strengths", "weaknesses", "correction", "generalAdvice"],
        },
      },
    });

    let resText = response.text;
    if (!resText) return null;
    resText = resText.replace(/```json|```/g, '').trim();
    return JSON.parse(resText) as WritingFeedback;
  } catch (error) {
    console.error("Error grading writing:", error);
    return null;
  }
};

// --- DAILY TIP ---

export const getDailyTip = async (): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Dame un consejo muy breve y práctico (máx 20 palabras) en ESPAÑOL para aprobar el examen Cambridge C1 Advanced.",
    });
    return response.text || "La constancia es la clave del éxito.";
  } catch (error) {
    return "Practica un poco cada día.";
  }
};

// --- STUDY PLAN ---

export const generateStudyPlan = async (profile: string): Promise<string> => {
  const ai = getAI();
  const prompt = `Genera un Plan de Estudio Semanal detallado para un estudiante de C1.
  Perfil del estudiante: ${profile}.
  
  El formato debe ser Markdown, claro y motivador. Incluye ejercicios específicos (ej: "Martes: Escribe un Essay sobre tecnología").
  Responde en ESPAÑOL.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
    });
    return response.text || "No se pudo generar el plan.";
  } catch (error) {
    return "Error al generar el plan.";
  }
};

// --- MASCOT (DEADPOOL) ---

export const getMascotComment = async (context: string, type: 'reaction' | 'help' | 'joke' = 'reaction'): Promise<string> => {
  const ai = getAI();
  
  let prompt = "";
  if (type === 'reaction') {
    prompt = `Eres una mascota estilo Deadpool. El usuario está en: "${context}". Dame una frase sarcástica y corta (máx 15 palabras) en ESPAÑOL.`;
  } else if (type === 'help') {
    prompt = `Eres una mascota estilo Deadpool. El usuario pide ayuda en "${context}". Dame un consejo útil pero con tono sarcástico en ESPAÑOL.`;
  } else {
    prompt = `Cuenta un chiste corto y sarcástico sobre aprender inglés en ESPAÑOL. Estilo Deadpool.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.9,
      }
    });
    return response.text || "¿En serio? ¿Otra vez?";
  } catch (error) {
    return "Máximo esfuerzo... o lo que sea.";
  }
};
