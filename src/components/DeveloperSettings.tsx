import React, { useState, useEffect } from 'react';
import { Save, Check, Terminal } from 'lucide-react';
import { DeveloperSettings as DeveloperSettingsType } from '../types';

export function DeveloperSettings() {
  const [llmApiKey, setLlmApiKey] = useState('');
  const [llmBaseUrl, setLlmBaseUrl] = useState('https://api.openai.com');
  const [llmModel, setLlmModel] = useState('gpt-3.5-turbo');

  const [imageApiKey, setImageApiKey] = useState('');
  const [imageBaseUrl, setImageBaseUrl] = useState('https://api.openai.com');
  const [imageModel, setImageModel] = useState('gpt-image-2');

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const json = localStorage.getItem('dev_settings');
    if (json) {
      try {
        const settings: DeveloperSettingsType = JSON.parse(json);
        if (settings.llmApiKey || settings.openaiApiKey) setLlmApiKey(settings.llmApiKey || settings.openaiApiKey || '');
        if (settings.llmBaseUrl || settings.openaiBaseUrl) setLlmBaseUrl(settings.llmBaseUrl || settings.openaiBaseUrl || 'https://api.openai.com');
        if (settings.llmModel) setLlmModel(settings.llmModel);

        if (settings.imageApiKey || settings.openaiApiKey) setImageApiKey(settings.imageApiKey || settings.openaiApiKey || '');
        if (settings.imageBaseUrl || settings.openaiBaseUrl) setImageBaseUrl(settings.imageBaseUrl || settings.openaiBaseUrl || 'https://api.openai.com');
        if (settings.imageModel) setImageModel(settings.imageModel);
      } catch (e) {}
    }
  }, []);

  const handleSave = () => {
    const settings: DeveloperSettingsType = {
      llmApiKey,
      llmBaseUrl: llmBaseUrl || 'https://api.openai.com',
      llmModel: llmModel || 'gpt-3.5-turbo',
      imageApiKey,
      imageBaseUrl: imageBaseUrl || 'https://api.openai.com',
      imageModel: imageModel || 'gpt-image-2',
    };
    localStorage.setItem('dev_settings', JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto p-4 space-y-4 z-10 relative">
      <div className="bg-neutral-900/90 backdrop-blur p-6 rounded-xl border border-red-900/30 shadow-[0_0_20px_rgba(220,38,38,0.1)] overflow-y-auto">
        <h2 className="text-xl font-bold tracking-widest text-red-500 flex items-center gap-3 mb-6 font-mono">
          <Terminal className="w-6 h-6" />
          核心矩阵配置
          <span className="text-[10px] text-red-900 border border-red-900/50 px-2 py-0.5 rounded ml-auto">ROOT_ACCESS</span>
        </h2>
        
        <p className="text-xs font-mono text-neutral-500 mb-8 border-l-2 border-red-900/50 pl-3">
          警告：你正在修改底层核心参数。留空将使用默认的虚空节点(Gemini)。影像合成模组必须手动桥接配置。
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-mono">
          {/* LLM Section */}
          <div className="space-y-4">
            <h3 className="font-bold tracking-widest text-sm text-neutral-300 border-b border-neutral-800 pb-2">文本逻辑中枢 (TEXT GEN)</h3>
            
            <div>
              <label className="block text-[10px] tracking-widest text-neutral-500 mb-1">
                NODE_ADDRESS (Base URL)
              </label>
              <input
                type="text"
                value={llmBaseUrl}
                onChange={(e) => setLlmBaseUrl(e.target.value)}
                placeholder="https://api.openai.com"
                className="w-full p-2.5 rounded bg-neutral-950 border border-neutral-800 text-neutral-300 focus:outline-none focus:border-red-500/50 text-xs"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-widest text-neutral-500 mb-1">
                ACCESS_TOKEN (API Key)
              </label>
              <input
                type="password"
                value={llmApiKey}
                onChange={(e) => setLlmApiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full p-2.5 rounded bg-neutral-950 border border-neutral-800 text-neutral-300 focus:outline-none focus:border-red-500/50 text-xs"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-widest text-neutral-500 mb-1">
                LOGIC_MODEL (Model Name)
              </label>
              <input
                type="text"
                value={llmModel}
                onChange={(e) => setLlmModel(e.target.value)}
                placeholder="gpt-3.5-turbo"
                className="w-full p-2.5 rounded bg-neutral-950 border border-neutral-800 text-neutral-300 focus:outline-none focus:border-red-500/50 text-xs"
              />
            </div>
          </div>

          {/* Image Section */}
          <div className="space-y-4">
            <h3 className="font-bold tracking-widest text-sm text-neutral-300 border-b border-neutral-800 pb-2">影像投射中枢 (IMAGE GEN)</h3>
            
            <div>
              <label className="block text-[10px] tracking-widest text-neutral-500 mb-1">
                NODE_ADDRESS (Base URL)
              </label>
              <input
                type="text"
                value={imageBaseUrl}
                onChange={(e) => setImageBaseUrl(e.target.value)}
                placeholder="https://api.openai.com"
                className="w-full p-2.5 rounded bg-neutral-950 border border-neutral-800 text-neutral-300 focus:outline-none focus:border-red-500/50 text-xs"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-widest text-neutral-500 mb-1">
                ACCESS_TOKEN (API Key)
              </label>
              <input
                type="password"
                value={imageApiKey}
                onChange={(e) => setImageApiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full p-2.5 rounded bg-neutral-950 border border-neutral-800 text-neutral-300 focus:outline-none focus:border-red-500/50 text-xs"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-widest text-neutral-500 mb-1">
                ILLUSION_MODEL (Model Name)
              </label>
              <input
                type="text"
                value={imageModel}
                onChange={(e) => setImageModel(e.target.value)}
                placeholder="gpt-image-2"
                className="w-full p-2.5 rounded bg-neutral-950 border border-neutral-800 text-neutral-300 focus:outline-none focus:border-red-500/50 text-xs"
              />
            </div>
          </div>
        </div>

        <div className="mt-10 pt-4 border-t border-neutral-800 flex justify-end">
          <button
            onClick={handleSave}
            className={`flex items-center gap-2 px-6 py-2.5 rounded text-sm font-bold tracking-widest transition-all font-mono border ${
              saved 
                ? 'bg-green-900/20 text-green-400 border-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.2)]'
                : 'bg-red-900/20 text-red-500 border-red-500/50 hover:bg-red-900/40 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]'
            }`}
          >
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? '参数已固化' : '覆写核心参数'}
          </button>
        </div>
      </div>
    </div>
  );
}
