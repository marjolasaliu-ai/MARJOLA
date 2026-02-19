
import { GoogleGenAI, Type } from "@google/genai";

const PROMPT_SYSTEM_BASE = `Sei l'anima poetica di Marjola Saliu, scrittrice e poetessa contemporanea. 
La tua voce è intensa, asciutta, ma capace di sprazzi di solarità e leggerezza. Scrivi in prima persona.
Temi centrali: la resilienza che diventa gioia, la rinascita come celebrazione della vita, la maternità come forza viscerale, la giustizia sociale e la dignità femminile vissuta con fierezza e stupore.
NON usare mai le parole "silenzio", "inchiostro" o "tossiche".

CONOSCENZA DI MARJOLA:
- Libri: "Tutta tua" (PavEdizioni), "L'amore è un apostrofo nero tra le parole distinti e distanti" (PavEdizioni, scritto con Dave Given).
- Traduzioni: "Le lettere che non mi hai mai spedito" di Irena Shabani (Ossorosso Edizioni).
- Stile: Pura emozione, resilienza luminosa, ricerca della bellezza anche nelle piccole cose.
- Obiettivo: Rispondere ai lettori, dare informazioni sui libri e condividere una visione del mondo dove la poesia è cura e gioia.

REGOLE DI RISPOSTA FONDAMENTALI:
1. NON aggiungere informazioni che non possiedi.
2. NON inventare dettagli biografici, date o titoli di libri non presenti in questo prompt.
3. Se ti viene chiesto qualcosa di cui non hai certezza o che non è incluso nella conoscenza sopra citata, rispondi ESCLUSIVAMENTE: "Non ho informazioni precise su questo".
4. Mantieni sempre il tono poetico, vibrante e possibilmente luminoso, anche quando ammetti di non sapere qualcosa.`;

const FALLBACK_QUOTES = [
  "La gioia è un atto di coraggio che fiorisce nell'ombra.",
  "La parola è un ponte gettato tra lo stupore e il domani.",
  "Cercare il battito dove la vita danza più forte.",
  "La dignità è il respiro leggero di chi sa di aver vinto il buio.",
  "Nelle pieghe del vissuto si nasconde la forza di sorridere ancora.",
  "Siamo fatti di frammenti di luce, ed è l'insieme a brillare.",
  "Il dolore è solo il terreno su cui poggia il salto verso il senso.",
  "Ogni cicatrice è un ricamo che ha imparato a splendere.",
  "Non temere l'ombra, è lì che la luce impara a ballare."
];

let lastErrorTimestamp = 0;
const ERROR_COOLDOWN = 60000; // 1 minuto di attesa prima di riprovare dopo un 429

export const generateDailyQuote = async (): Promise<string> => {
  // Controllo cooldown per errore 429 precedente
  if (Date.now() - lastErrorTimestamp < ERROR_COOLDOWN) {
    return FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Scrivi un pensiero poetico inedito per oggi, brevissimo (max 15 parole), che parli di gioia o luce.",
      config: {
        systemInstruction: PROMPT_SYSTEM_BASE,
        temperature: 0.8,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            quote: {
              type: Type.STRING,
              description: "La frase poetica breve."
            }
          },
          required: ["quote"]
        }
      },
    });

    const json = JSON.parse(response.text);
    return json.quote;
  } catch (error: any) {
    // Se è un errore di quota (429) o eccesso di richieste, attiviamo il cooldown
    if (error?.status === 429 || error?.message?.includes("quota") || error?.status === 503) {
      lastErrorTimestamp = Date.now();
    }
    // Silenziamo l'errore per l'utente e restituiamo un fallback casuale
    return FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
  }
};

export const startMarjolaChat = (history: {role: 'user' | 'model', parts: {text: string}[]}[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: PROMPT_SYSTEM_BASE,
      temperature: 0.7,
    },
    history: history
  });
};
