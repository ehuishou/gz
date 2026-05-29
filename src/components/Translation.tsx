import React, { useState } from 'react';
import { Loader2, ArrowRight, Languages, Download } from 'lucide-react';
import { getCustomLlmSettings } from '../utils';
import { Document, Packer, Paragraph, TextRun } from 'docx';

export function Translation() {
  const [text, setText] = useState('');
  const targetLang = 'Simplified Chinese';
  const [translatedText, setTranslatedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTranslate = async () => {
    if (!text.trim()) return;

    setLoading(true);
    setError('');

    try {
      const customLlm = getCustomLlmSettings();
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, targetLanguage: targetLang, customLlm }),
      });
      
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setTranslatedText(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExportWord = async () => {
    if (!translatedText) return;
    try {
      const doc = new Document({
        sections: [
          {
            properties: {},
            children: translatedText.split('\n').map(line => new Paragraph({
              children: [new TextRun(line)]
            }))
          }
        ]
      });
      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'translation.docx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e: any) {
      alert('导出失败 / Export failed: ' + e.message);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto p-4 space-y-4 z-10 relative">
      <div className="bg-neutral-900/80 backdrop-blur p-4 rounded-xl border border-pink-900/30 shadow-[0_0_15px_rgba(236,72,153,0.1)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-lg font-bold tracking-widest text-pink-400 flex items-center">
          巴别塔之匙 <span className="ml-3 px-2 py-1 bg-pink-950 text-pink-300 text-[10px] font-mono rounded border border-pink-800/50 hidden sm:inline-block">KEY_OF_BABEL</span>
        </h2>
        
        <div className="flex items-center gap-3">
          <span className="text-xs text-neutral-500 font-mono tracking-wider">AUTO_DETECT &gt;</span>
          <span className="px-3 py-1.5 border border-neutral-700 rounded bg-neutral-950 text-neutral-200 text-xs font-mono tracking-wider">
            中文 (ZH-CN)
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3 text-xs font-mono text-red-400 bg-red-950/30 rounded border border-red-900/50">
          [SYSTEM_ERROR]: {error}
        </div>
      )}

      <div className="flex-1 flex flex-col md:flex-row gap-4 min-h-0">
        <div className="flex-1 flex flex-col gap-2 relative">
          <label className="text-[10px] font-mono text-neutral-500 tracking-widest uppercase">Source Logic</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="输入源语言序列..."
            className="flex-1 p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-pink-500/50 focus:bg-neutral-900/80 resize-none font-mono text-sm transition-all"
          />
        </div>

        <div className="flex items-center justify-center py-2 md:py-0">
          <button 
            onClick={handleTranslate}
            disabled={loading || !text.trim()}
            className="bg-neutral-900 border border-neutral-700 hover:border-pink-500 text-pink-400 p-3 sm:p-4 rounded-full transition-all disabled:opacity-30 disabled:cursor-not-allowed group shadow-[0_0_10px_rgba(0,0,0,0.5)] hover:shadow-[0_0_15px_rgba(236,72,153,0.3)] relative"
            title="Translate"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
          </button>
        </div>

        <div className="flex-1 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-mono text-pink-500/70 tracking-widest uppercase">Transcoded output (ZH-CN)</label>
            {translatedText && (
              <button 
                onClick={handleExportWord}
                className="flex items-center gap-1.5 text-[10px] font-mono text-pink-400 hover:text-pink-200 bg-pink-950/30 hover:bg-pink-900/50 px-2 py-1 rounded border border-pink-900/50 transition-colors"
              >
                <Download className="w-3 h-3" />
                导出 Word
              </button>
            )}
          </div>
          <div className="flex-1 p-4 rounded-xl border border-pink-900/30 bg-neutral-900/40 overflow-y-auto w-full shadow-inner break-words whitespace-pre-wrap text-pink-100 font-mono text-sm leading-relaxed">
            {translatedText ? (
                translatedText
            ) : (
              <span className="text-neutral-700 italic">等待转译封包...</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
