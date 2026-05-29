import React, { useState } from 'react';
import { FileText, Image as ImageIcon, UserCircle, Languages, Sparkles, ChevronLeft } from 'lucide-react';
import { Tab } from './types';
import { DocumentSummarization } from './components/DocumentSummarization';
import { ImageGeneration } from './components/ImageGeneration';
import { Roleplay } from './components/Roleplay';
import { Translation } from './components/Translation';
import { DeveloperSettings } from './components/DeveloperSettings';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [logoClicks, setLogoClicks] = useState(0);

  const handleLogoClick = () => {
    if (logoClicks >= 4) {
      setActiveTab('developer');
      setLogoClicks(0);
    } else {
      setLogoClicks(prev => prev + 1);
      setTimeout(() => {
        setLogoClicks(0);
      }, 1000);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-neutral-950 text-neutral-100 font-sans selection:bg-cyan-900 selection:text-cyan-50">
      <header className="bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800 sticky top-0 z-20 shrink-0">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
             {activeTab !== 'home' && (
               <button onClick={() => setActiveTab('home')} className="p-2 -ml-2 rounded-lg hover:bg-neutral-800 transition-colors">
                 <ChevronLeft className="w-5 h-5 text-neutral-400" />
               </button>
             )}
             <div 
               className="flex items-center gap-3 cursor-pointer select-none group"
               onClick={handleLogoClick}
             >
               <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-900 to-purple-900 border border-purple-500/30 flex items-center justify-center group-active:scale-95 transition-transform shadow-[0_0_15px_rgba(124,58,237,0.3)]">
                 <Sparkles className="w-4 h-4 text-cyan-300" />
               </div>
               <span className="font-bold text-lg text-neutral-100 tracking-widest">虚空终端 <span className="text-xs text-purple-400 font-mono tracking-normal">Akasha_v1.0</span></span>
             </div>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden min-h-0 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(88,28,135,0.15),transparent_70%)] pointer-events-none"></div>

        {activeTab === 'home' && <HomeGrid onSelect={setActiveTab} />}
        {activeTab === 'summary' && <DocumentSummarization />}
        {activeTab === 'image' && <ImageGeneration />}
        {activeTab === 'roleplay' && <Roleplay />}
        {activeTab === 'translation' && <Translation />}
        {activeTab === 'developer' && <DeveloperSettings />}
      </main>
    </div>
  );
}

function HomeGrid({ onSelect }: { onSelect: (tab: Tab) => void }) {
  const features = [
    { id: 'summary', title: '记忆萃取', desc: '文档总结与分析', icon: <FileText className="w-8 h-8 mb-4 text-cyan-400 group-hover:drop-shadow-[0_0_10px_rgba(34,211,238,0.8)] transition-all" /> },
    { id: 'image', title: '幻象具现', desc: '文本生成图像', icon: <ImageIcon className="w-8 h-8 mb-4 text-purple-400 group-hover:drop-shadow-[0_0_10px_rgba(192,132,252,0.8)] transition-all" /> },
    { id: 'roleplay', title: '灵魂降格', desc: 'AI 角色扮演对话', icon: <UserCircle className="w-8 h-8 mb-4 text-indigo-400 group-hover:drop-shadow-[0_0_10px_rgba(129,140,248,0.8)] transition-all" /> },
    { id: 'translation', title: '巴别塔之匙', desc: '智能多语言翻译', icon: <Languages className="w-8 h-8 mb-4 text-pink-400 group-hover:drop-shadow-[0_0_10px_rgba(244,114,182,0.8)] transition-all" /> },
  ] as const;

  return (
    <div className="h-full flex items-center justify-center p-4">
      <div className="grid grid-cols-2 gap-4 w-full max-w-[340px] sm:max-w-lg z-10">
        {features.map((f) => (
          <button
            key={f.id}
            onClick={() => onSelect(f.id as Tab)}
            className="flex flex-col items-center justify-center aspect-square p-4 sm:p-6 rounded-2xl bg-neutral-900/50 backdrop-blur border border-neutral-800/80 hover:border-neutral-500 hover:bg-neutral-800/80 transition-all group overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
            <div className="group-hover:-translate-y-1 transition-transform duration-300 flex flex-col items-center">
               {f.icon}
               <h3 className="text-sm sm:text-base font-bold text-neutral-200 tracking-widest uppercase">{f.title}</h3>
               <p className="text-[10px] sm:text-xs text-neutral-500 mt-2 font-mono">{f.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
