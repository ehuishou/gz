import { DeveloperSettings } from './types';

export function getCustomLlmSettings() {
  try {
    const json = localStorage.getItem('dev_settings');
    if (json) {
      const parsed: DeveloperSettings = JSON.parse(json);
      return {
        apiKey: parsed.llmApiKey || parsed.openaiApiKey,
        baseUrl: parsed.llmBaseUrl || parsed.openaiBaseUrl,
        model: parsed.llmModel
      };
    }
  } catch(e) {}
  return null;
}

export function getCustomImageSettings() {
  try {
    const json = localStorage.getItem('dev_settings');
    if (json) {
      const parsed: DeveloperSettings = JSON.parse(json);
      return {
        apiKey: parsed.imageApiKey || parsed.openaiApiKey,
        baseUrl: parsed.imageBaseUrl || parsed.openaiBaseUrl,
        model: parsed.imageModel
      };
    }
  } catch(e) {}
  return null;
}
