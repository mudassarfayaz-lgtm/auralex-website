
export type ProcessingStatus = 'pending' | 'processing' | 'completed' | 'error';
export type MediaType = 'image' | 'video' | 'audio';

export interface TranscriptionSettings {
  model: 'flash' | 'pro';
  language: 'auto' | 'en' | 'es' | 'fr' | 'de' | 'zh' | 'ja';
  speakerLabeling: boolean;
  removeFillers: boolean;
  punctuationDetail: 'standard' | 'high';
  pdfHeader?: string;
  pdfFooter?: string;
  customApiKey?: string;
}

export interface MediaItem {
  id: string;
  preview: string; // Blob URL for current session
  base64: string;
  mimeType: string;
  status: ProcessingStatus;
  stage?: 'reading' | 'analyzing' | 'streaming' | 'finalizing';
  progress?: number;
  text?: string;
  error?: string;
  type: MediaType;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  text: string;
  type: MediaType;
  pageCount: number;
  title: string;
}

export interface ConversionState {
  items: MediaItem[];
  isProcessing: boolean;
  error: string | null;
  combinedText: string;
  history: HistoryItem[];
  settings: TranscriptionSettings;
}
