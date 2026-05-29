import React, { useState } from 'react';
import { Loader2, Image as ImageIcon } from 'lucide-react';
import { DeveloperSettings } from '../types';
import { getCustomImageSettings } from '../utils';

export function ImageGeneration() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<{url: string, prompt: string}[]>([]);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setError('');

    try {
      const customImage = getCustomImageSettings();
      const res = await fetch('/api/image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: prompt,
          customImage
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || '生成链接断裂');
      }

      setImages([{ url: data.result, prompt }, ...images]);
      setPrompt('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto p-4 space-y-4 z-10 relative">
      <div className="bg-neutral-900/80 backdrop-blur p-4 sm:p-6 rounded-xl border border-purple-900/50 shadow-[0_0_15px_rgba(147,51,234,0.1)]">
        <h2 className="text-lg font-bold tracking-widest text-purple-400 flex items-center mb-4">
           幻象具现 <span className="ml-3 px-2 py-1 bg-purple-950 text-purple-300 text-[10px] font-mono rounded border border-purple-800/50 hidden sm:inline-block">ILLUSION_MANIFESTATION</span>
        </h2>
        
        {error && (
          <div className="mb-4 p-3 text-xs font-mono text-red-400 bg-red-950/30 rounded border border-red-900/50">
            {error}
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="构想你的幻象要素..."
            className="flex-1 p-3 rounded-lg bg-neutral-950 border border-neutral-700 text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 font-mono text-sm transition-all"
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
          />
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="px-4 sm:px-6 rounded-lg bg-purple-600/20 border border-purple-500/50 text-purple-400 font-bold tracking-widest hover:bg-purple-600/40 hover:text-purple-200 hover:shadow-[0_0_15px_rgba(168,85,247,0.4)] disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            投影
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {images.map((img, idx) => (
            <div key={idx} className="bg-neutral-900/50 p-2 rounded-xl border border-neutral-800 hover:border-purple-900/50 transition-colors shadow-sm flex flex-col gap-2 group">
              <div className="relative overflow-hidden rounded-lg aspect-square">
                 <img src={img.url} alt={img.prompt} className="w-full h-full object-cover bg-neutral-950 scale-100 group-hover:scale-105 transition-transform duration-500" />
                 <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-lg pointer-events-none"></div>
              </div>
              <p className="text-xs text-neutral-500 px-2 pb-1 truncate font-mono" title={img.prompt}>
                <span className="text-purple-500/50 mr-1">&gt;</span> {img.prompt}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
