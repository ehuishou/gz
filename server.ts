import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini API
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // --- API Routes ---

  // Document Summarization
  app.post('/api/summarize', async (req, res) => {
    try {
      const { text, attachments, customLlm } = req.body;
      if (!text && (!attachments || attachments.length === 0)) return res.status(400).json({ error: 'Text or attachment is required' });

      const apiKey = customLlm?.apiKey || process.env.LLM_API_KEY;
      const baseUrl = customLlm?.baseUrl || process.env.LLM_BASE_URL;
      const modelName = customLlm?.model || process.env.LLM_MODEL || 'gpt-3.5-turbo';

      let fullText = `Please summarize the following document cleanly and concisely:\n\n${text || ''}\n\n`;
      let hasPdf = false;
      if (attachments) {
        for (const doc of attachments) {
          if (doc.text) fullText += `\n[Data from ${doc.name}]:\n${doc.text}\n`;
          if (doc.base64Pdf) hasPdf = true;
        }
      }

      if (apiKey && baseUrl) {
        if (hasPdf) return res.status(400).json({ error: 'LLM Node doesn\'t support inline PDF format. Please use text/docx/pptx formats or Gemini Node.' });

        const url = new URL('/v1/chat/completions', baseUrl).toString();
        const contentArray: any[] = [{ type: 'text', text: fullText }];
        
        if (attachments) {
          for (const doc of attachments) {
            for (const img of doc.images) {
              contentArray.push({ type: 'image_url', image_url: { url: `data:${img.mimeType};base64,${img.base64}` } });
            }
          }
        }

        const messages = [{ role: 'user', content: contentArray.length === 1 ? contentArray[0].text : contentArray }];

        const fetchRes = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: modelName,
            messages: messages
          })
        });
        const data = await fetchRes.json();
        if (!fetchRes.ok) throw new Error(data.error?.message || 'OpenAI API error');
        return res.json({ result: data.choices[0].message.content });
      }

      const contents: any[] = [fullText];
      if (attachments) {
        for (const doc of attachments) {
          if (doc.base64Pdf) contents.push({ inlineData: { data: doc.base64Pdf, mimeType: 'application/pdf' } });
          for (const img of doc.images) contents.push({ inlineData: { data: img.base64, mimeType: img.mimeType } });
        }
      }

      const response = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: contents,
      });

      res.json({ result: response.text });
    } catch (error: any) {
      console.error('Summarize error:', error);
      res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
  });

  // Translation
  app.post('/api/translate', async (req, res) => {
    try {
      const { text, targetLanguage, customLlm } = req.body;
      if (!text || !targetLanguage) return res.status(400).json({ error: 'Text and targetLanguage are required' });

      const apiKey = customLlm?.apiKey || process.env.LLM_API_KEY;
      const baseUrl = customLlm?.baseUrl || process.env.LLM_BASE_URL;
      const modelName = customLlm?.model || process.env.LLM_MODEL || 'gpt-3.5-turbo';

      if (apiKey && baseUrl) {
        const url = new URL('/v1/chat/completions', baseUrl).toString();
        const fetchRes = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: modelName,
            messages: [{ role: 'user', content: `Translate the following text into ${targetLanguage}, directly return the translated text without adding any prefix or explanation:\n\n${text}` }]
          })
        });
        const data = await fetchRes.json();
        if (!fetchRes.ok) throw new Error(data.error?.message || 'OpenAI API error');
        return res.json({ result: data.choices[0].message.content });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: `Translate the following text into ${targetLanguage}, directly return the translated text without adding any prefix or explanation:\n\n${text}`,
      });

      res.json({ result: response.text });
    } catch (error: any) {
      console.error('Translate error:', error);
      res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
  });

  // Roleplay Analysis (Summary of personality)
  app.post('/api/analyze-celebrity', async (req, res) => {
    try {
      const { name, customLlm } = req.body;
      if (!name) return res.status(400).json({ error: 'Name is required' });

      const apiKey = customLlm?.apiKey || process.env.LLM_API_KEY;
      const baseUrl = customLlm?.baseUrl || process.env.LLM_BASE_URL;
      const modelName = customLlm?.model || process.env.LLM_MODEL || 'gpt-3.5-turbo';

      if (apiKey && baseUrl) {
        const url = new URL('/v1/chat/completions', baseUrl).toString();
        const fetchRes = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: modelName,
            messages: [
              { role: 'system', content: 'You are an expert acting coach analyzing a celebrity.' },
              { role: 'user', content: `Briefly summarize the personality, speaking style, and catchphrases of "${name}". Keep it under 100 words.` }
            ]
          })
        });
        const data = await fetchRes.json();
        if (!fetchRes.ok) throw new Error(data.error?.message || 'OpenAI API error');
        return res.json({ result: data.choices[0].message.content });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: `Briefly summarize the personality, speaking style, and catchphrases of "${name}". Keep it under 100 words.`,
        config: {
          systemInstruction: 'You are an expert acting coach analyzing a celebrity.'
        }
      });

      res.json({ result: response.text });
    } catch (error: any) {
      console.error('Analyze error:', error);
      res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
  });

  // Roleplay Chat
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, name, history, customLlm } = req.body;
      if (!message || !name) return res.status(400).json({ error: 'Message and name are required' });

      const apiKey = customLlm?.apiKey || process.env.LLM_API_KEY;
      const baseUrl = customLlm?.baseUrl || process.env.LLM_BASE_URL;
      const modelName = customLlm?.model || process.env.LLM_MODEL || 'gpt-3.5-turbo';

      if (apiKey && baseUrl) {
        const messages = [];
        messages.push({ role: 'system', content: `You are now roleplaying as ${name}. Adopt their personality, speaking style, tone, and typical expressions. Never break character. Never admit you are an AI.` });
        for (const msg of history || []) {
          messages.push({ role: msg.role === 'user' ? 'user' : 'assistant', content: msg.content });
        }
        messages.push({ role: 'user', content: message });

        const url = new URL('/v1/chat/completions', baseUrl).toString();
        const fetchRes = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: modelName,
            messages: messages
          })
        });
        const data = await fetchRes.json();
        if (!fetchRes.ok) throw new Error(data.error?.message || 'OpenAI API error');
        return res.json({ result: data.choices[0].message.content });
      }

      // Transform history for the chat setup
      // We don't use ai.chats.create if we have past history in a stateless way unless we reconstruct it.
      // Easiest is to format history into the prompt or use contents array.
      
      const contents = [];
      for (const msg of history || []) {
        contents.push({ role: msg.role === 'user' ? 'user' : 'model', parts: [{ text: msg.content }] });
      }
      contents.push({ role: 'user', parts: [{ text: message }] });

      const response = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: contents as any,
        config: {
          systemInstruction: `You are now roleplaying as ${name}. Adopt their personality, speaking style, tone, and typical expressions. Never break character. Never admit you are an AI.`,
        }
      });

      res.json({ result: response.text });
    } catch (error: any) {
      console.error('Chat error:', error);
      res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
  });

  // Image Generation
  app.post('/api/image', async (req, res) => {
    try {
      const { prompt, customImage } = req.body;
      if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

      const apiKey = customImage?.apiKey || process.env.IMAGE_API_KEY;
      const baseUrl = customImage?.baseUrl || process.env.IMAGE_BASE_URL || 'https://api.openai.com';
      const modelName = customImage?.model || process.env.IMAGE_MODEL || 'gpt-image-2';

      if (!apiKey) {
        return res.status(400).json({ error: 'Image Generation API is not configured. Please enter it in Developer Settings or set IMAGE_API_KEY in backend.' });
      }

      const url = new URL('/v1/images/generations', baseUrl).toString();
      const fetchRes = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: modelName,
          prompt: prompt,
          n: 1,
          size: "1024x1024"
        })
      });
      const data = await fetchRes.json();
      if (!fetchRes.ok) throw new Error(data.error?.message || 'Image API error');
      
      if (data.data && data.data.length > 0) {
        return res.json({ result: data.data[0].url });
      } else {
        throw new Error('No image returned from API');
      }
    } catch (error: any) {
      console.error('Image error:', error);
      res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
  });

  // --- Vite Middleware in Dev, Static Files in Prod ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
