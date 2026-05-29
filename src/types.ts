export type Tab = 'home' | 'summary' | 'image' | 'roleplay' | 'translation' | 'developer';

export interface DeveloperSettings {
  llmApiKey?: string;
  llmBaseUrl?: string;
  llmModel?: string;

  imageApiKey?: string;
  imageBaseUrl?: string;
  imageModel?: string;

  openaiApiKey?: string;
  openaiBaseUrl?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
