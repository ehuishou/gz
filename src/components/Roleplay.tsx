import React, { useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { ChatMessage } from '../types';
import { getCustomLlmSettings } from '../utils';

export function Roleplay() {
  const [celebName, setCelebName] = useState('');
  const [activeCeleb, setActiveCeleb] = useState('');
  const [profile, setProfile] = useState('');
  
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<ChatMessage[]>([]);
  
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [error, setError] = useState('');

  const handleStartRoleplay = async () => {
    if (!celebName.trim()) return;
    
    setLoadingProfile(true);
    setError('');
    
    try {
      const customLlm = getCustomLlmSettings();
      const response = await fetch('/api/analyze-celebrity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: celebName, customLlm }),
      });
      
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setProfile(data.result);
      setActiveCeleb(celebName);
      setHistory([]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || !activeCeleb) return;

    const userMsg = input;
    setInput('');
    const newHistory: ChatMessage[] = [...history, { role: 'user', content: userMsg }];
    setHistory(newHistory);
    setLoadingChat(true);

    try {
      const customLlm = getCustomLlmSettings();
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, name: activeCeleb, history: history, customLlm }),
      });
      
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setHistory([...newHistory, { role: 'model', content: data.result }]);
    } catch (err: any) {
      setError(err.message);
      setHistory([...newHistory, { role: 'model', content: '[LINK_CORRUPTED]: 连接中断。' }]);
    } finally {
      setLoadingChat(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto p-4 space-y-4 z-10 relative">
      <div className="bg-neutral-900/80 backdrop-blur p-4 rounded-xl border border-indigo-900/30 shadow-[0_0_15px_rgba(99,102,241,0.1)]">
        <h2 className="text-lg font-bold tracking-widest text-indigo-400 flex items-center gap-2 mb-4">
          灵魂降格 <span className="ml-1 px-2 py-1 bg-indigo-950 text-indigo-300 text-[10px] font-mono rounded border border-indigo-800/50 hidden sm:inline-block">SOUL_DESCENT</span>
        </h2>
        
        <div className="flex gap-2">
          <input
            type="text"
            value={celebName}
            onChange={(e) => setCelebName(e.target.value)}
            placeholder="输入目标真名 (如: 尼采, 爱因斯坦)..."
            className="flex-1 p-3 rounded-lg bg-neutral-950 border border-neutral-700 text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono text-sm transition-all"
            onKeyDown={(e) => e.key === 'Enter' && handleStartRoleplay()}
          />
          <button
            onClick={handleStartRoleplay}
            disabled={loadingProfile || !celebName.trim()}
            className="px-4 sm:px-6 rounded-lg bg-indigo-600/20 border border-indigo-500/50 text-indigo-400 font-bold tracking-widest hover:bg-indigo-600/40 hover:text-indigo-200 hover:shadow-[0_0_15px_rgba(129,140,248,0.4)] disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
          >
            {loadingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : '锚定'}
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 text-xs font-mono text-red-400 bg-red-950/30 rounded border border-red-900/50">
            [ERROR]: {error}
          </div>
        )}

        {profile && (
          <div className="mt-4 p-3 bg-neutral-950 border border-indigo-900/50 text-indigo-200 rounded-lg text-xs font-mono leading-relaxed relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500/50"></div>
            <strong>[意识剖析面板]</strong><br/>
            {profile}
          </div>
        )}
      </div>

      {activeCeleb && (
        <div className="flex-1 bg-neutral-900/60 backdrop-blur rounded-xl border border-neutral-800 flex flex-col overflow-hidden shadow-lg">
          <div className="bg-neutral-950 p-2 sm:p-3 border-b border-neutral-800 font-mono text-xs sm:text-sm tracking-widest text-indigo-400 text-center flex justify-between items-center px-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
              意识直连: {activeCeleb}
            </div>
            <span className="text-[10px] text-neutral-600">STATE: SYNCED</span>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {history.length === 0 && !loadingChat && (
              <div className="text-center text-neutral-600 mt-10 font-mono text-xs">
                &gt; 通道已建立。请开始注入信息封包...
              </div>
            )}
            {history.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`relative max-w-full min-w-[20%] rounded-lg p-3 sm:p-4 text-sm font-mono leading-relaxed border resize-x overflow-auto ${
                  msg.role === 'user' 
                    ? 'bg-neutral-800 text-neutral-300 border-neutral-700' 
                    : 'bg-indigo-950/30 text-indigo-100 border-indigo-900/50 shadow-[0_0_10px_rgba(99,102,241,0.1)]'
                }`}>
                  <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                </div>
              </div>
            ))}
            {loadingChat && (
              <div className="flex justify-start">
                <div className="bg-indigo-950/30 border border-indigo-900/50 rounded-lg p-3 flex items-center gap-3">
                  <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                  <span className="text-indigo-400 text-[10px] font-mono">对方意识具象化中...</span>
                </div>
              </div>
            )}
          </div>
          
          <div className="p-3 border-t border-neutral-800 bg-neutral-950 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`向 ${activeCeleb} 传输意志...`}
              className="flex-1 p-3 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button
              onClick={handleSend}
              disabled={loadingChat || !input.trim()}
              className="px-4 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/50 hover:bg-indigo-600/40 hover:text-indigo-200 disabled:opacity-30 transition-all flex items-center justify-center group"
            >
              <Send className="w-5 h-5 group-hover:translate-x-1 group-active:scale-90 transition-all" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
