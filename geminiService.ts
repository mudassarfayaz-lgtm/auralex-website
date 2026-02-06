
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { TranscriptionSettings } from "../types";

const LANGUAGE_MAP: Record<string, string> = {
  auto: "detect the language automatically",
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  zh: "Chinese",
  ja: "Japanese"
};

const cleanAIOutput = (text: string): string => {
  if (!text) return "";
  return text
    .replace(/^[\s\n]*```[a-z]*\n/gi, '')
    .replace(/\n```[\s\n]*$/gi, '')
    .replace(/```/gi, '')
    .trim();
};

/**
 * Process Media Content with high-speed verbatim accuracy.
 */
export const processMediaContentStream = async (
  base64Data: string, 
  mimeType: string, 
  type: 'image' | 'video' | 'audio',
  settings: TranscriptionSettings,
  onChunk: (text: string) => void
): Promise<string> => {
  // Priority: Custom Manual Key > Standard Environment Key
  const activeKey = settings.customApiKey || process.env.API_KEY || "";
  if (!activeKey) {
    throw new Error("No API key detected. Please configure your key in Settings.");
  }

  const ai = new GoogleGenAI({ apiKey: activeKey });
  const modelName = settings.model === 'pro' ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';

  let systemInstruction = "";
  
  if (type === 'image') {
    systemInstruction = `Role: Precision OCR Engine.
Task: Extract ALL text from the provided image.
Language: ${LANGUAGE_MAP[settings.language]}.
Rules: 
- 100% fidelity. Do not summarize.
- Preserve structure using HTML <table> for grids/tables.
- Use <b> for headings. 
- Output ONLY the extracted text/HTML content.`;
  } else {
    systemInstruction = `Role: Verbatim Transcription Specialist.
Task: Provide a literal, word-for-word transcript.
Language: ${LANGUAGE_MAP[settings.language]}.
Strict Rules:
- ZERO Summarization. Every spoken word must be transcribed.
- ${settings.removeFillers ? 'Filter out filler sounds like "um", "uh", "ah".' : 'Transcribe every filler sound exactly as spoken.'}
- ${settings.speakerLabeling ? 'Clearly label speakers (e.g. "Speaker 1: [text]").' : 'Flowing transcript without labels.'}
- Use <br/> for paragraph breaks.
- If quality is poor, do your best but never hallucinate content.
- Output ONLY the transcript. No preamble.`;
  }

  const mediaPart = { 
    inlineData: { 
      mimeType: mimeType, 
      data: base64Data 
    } 
  };

  const textPart = { 
    text: "Analyze this media and provide the literal transcription/content immediately." 
  };

  try {
    const result = await ai.models.generateContentStream({
      model: modelName,
      contents: [{ parts: [mediaPart, textPart] }],
      config: { 
        systemInstruction,
        temperature: 0.1,
      }
    });

    let fullText = "";
    for await (const chunk of result) {
      const chunkText = chunk.text || "";
      fullText += chunkText;
      onChunk(cleanAIOutput(fullText));
    }
    
    return cleanAIOutput(fullText) || "Transcription failed or returned empty.";
  } catch (error: any) {
    console.error(`Transcription Engine Error:`, error);
    if (error?.message?.includes("Requested entity was not found") || error?.message?.includes("API_KEY_INVALID")) {
        throw new Error("Invalid API Key. Please check your key in Settings.");
    }
    throw new Error(error?.message || "Internal AI pipeline error.");
  }
};

export const organizeText = async (rawText: string, customApiKey?: string): Promise<string> => {
  const activeKey = customApiKey || process.env.API_KEY || "";
  const ai = new GoogleGenAI({ apiKey: activeKey });
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [{ parts: [{ text: `Take this raw text and format it into a professional document with <b> and <br/> tags. Output ONLY HTML: ${rawText}` }] }],
      config: { temperature: 0.1 }
    });
    return cleanAIOutput(response.text || rawText);
  } catch (error) {
    return rawText;
  }
};

export const rewriteText = async (rawText: string, customApiKey?: string): Promise<string> => {
  const activeKey = customApiKey || process.env.API_KEY || "";
  const ai = new GoogleGenAI({ apiKey: activeKey });
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [{ parts: [{ text: `Rewrite this content to be professional and polished while keeping all data. Output ONLY HTML: ${rawText}` }] }],
      config: { temperature: 0.1 }
    });
    return cleanAIOutput(response.text || rawText);
  } catch (error) {
    return rawText;
  }
};
