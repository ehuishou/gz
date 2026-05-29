import React, { useState } from 'react';
import { Download, Loader2, Paperclip, File, X } from 'lucide-react';
import { ChatMessage } from '../types';
import { getCustomLlmSettings } from '../utils';
import { parseDocument, ParsedDocument } from '../fileParser';

export function DocumentSummarization() {
  const [text, setText] = useState('');
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [attachments, setAttachments] = useState<ParsedDocument[]>([]);
  const [uploadingFiles, setUploadingFiles] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setUploadingFiles(true);
    try {
      const files = Array.from(e.target.files);
      const parsed = await Promise.all(files.map(parseDocument));
      setAttachments(prev => [...prev, ...parsed]);
    } catch (err: any) {
      alert('解析文件失败 / Failed to parse file: ' + err.message);
    } finally {
      setUploadingFiles(false);
      // Reset input so the same file could be selected again
      e.target.value = '';
    }
  };

  const handleSummarize = async () => {
    if (!text.trim() && attachments.length === 0) return;
    
    setLoading(true);
    let userRecord = text;
    if (attachments.length > 0) {
      userRecord += `\n[Attached ${attachments.length} files]`;
    }
    const newHistory: ChatMessage[] = [...history, { role: 'user', content: userRecord.trim() }];
    setHistory(newHistory);

    try {
      const customLlm = getCustomLlmSettings();
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, attachments, customLlm }),
      });
      
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setHistory([...newHistory, { role: 'model', content: data.result }]);
      setText('');
      setAttachments([]);
    } catch (err: any) {
      alert('Error: ' + err.message);
      setHistory([...newHistory, { role: 'model', content: '[SYSTEM_ERROR]: ' + err.message }]);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const fileContent = history
      .map((msg) => `[${msg.role === 'user' ? 'SOURCETEXT' : 'EXTRACTED_DATA'}]:\n${msg.content}\n`)
      .join('\n====================================\n\n');
    
    const blob = new Blob([fileContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'void_record.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto p-4 space-y-4 z-10 relative">
      <div className="flex justify-between items-center bg-neutral-900/80 backdrop-blur p-4 rounded-xl border border-cyan-900/30 shadow-[0_0_15px_rgba(8,145,178,0.1)]">
        <h2 className="text-lg font-bold tracking-widest text-cyan-400 flex items-center">
           记忆萃取 <span className="ml-3 px-2 py-1 bg-cyan-950 text-cyan-300 text-[10px] font-mono rounded border border-cyan-800/50 hidden sm:inline-block">MEMORY_EXTRACTION</span>
        </h2>
        {history.length > 0 && (
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-mono text-cyan-400 bg-cyan-950/50 border border-cyan-900 rounded hover:bg-cyan-900 hover:text-cyan-200 transition-colors"
          >
            <Download className="w-3 h-3" />
            导出矩阵
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {history.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-lg p-4 font-mono text-sm leading-relaxed border ${
              msg.role === 'user' 
                ? 'bg-neutral-800/80 text-neutral-300 border-neutral-700' 
                : 'bg-cyan-950/30 text-cyan-100 border-cyan-900/50 shadow-[0_0_10px_rgba(8,145,178,0.1)]'
            }`}>
              <pre className="whitespace-pre-wrap font-mono break-words">{msg.content}</pre>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-cyan-950/30 border border-cyan-900/50 rounded-lg p-4 flex items-center gap-3">
              <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
              <span className="text-cyan-400 text-xs font-mono">萃取数据中...</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 relative">
        {uploadingFiles && (
          <div className="text-cyan-400 text-xs font-mono mb-1 animate-pulse">正在解析载入的档案特征...</div>
        )}
        
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 p-2 bg-neutral-900/50 rounded-lg border border-neutral-800">
            {attachments.map((doc, idx) => (
              <div key={idx} className="flex items-center gap-2 bg-cyan-950/30 text-cyan-400 text-xs px-2 py-1 border border-cyan-900/50 rounded pointer-events-auto">
                <File className="w-3 h-3" />
                <span>{doc.name}</span>
                {doc.images.length > 0 && <span className="text-cyan-600">[{doc.images.length} imgs]</span>}
                <button 
                  onClick={() => setAttachments(atts => atts.filter((_, i) => i !== idx))} 
                  className="text-cyan-600 hover:text-cyan-300 transition-colors pointer-events-auto"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => document.getElementById('file-upload')?.click()}
            className="p-3 rounded-lg overflow-hidden bg-neutral-900/80 border border-neutral-700 text-neutral-400 hover:text-cyan-400 hover:border-cyan-500 transition-all flex items-center justify-center shrink-0 disabled:opacity-50"
            title="接入外部数据 (MD, PDF, DOCX, PPTX)"
            disabled={loading || uploadingFiles}
          >
            <Paperclip className="w-5 h-5" />
          </button>
          <input 
            type="file" 
            id="file-upload" 
            className="hidden" 
            accept=".md,.txt,.pdf,.docx,.pptx,image/*"
            multiple
            onChange={handleFileUpload}
          />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="输入需要解构的文本档案或侧边汇入实体档案..."
            className="flex-1 p-3 rounded-lg bg-neutral-900/80 border border-neutral-700 text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 resize-none min-h-[80px] font-mono text-sm transition-all"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSummarize();
              }
            }}
          />
          <button
            onClick={handleSummarize}
            disabled={loading || (!text.trim() && attachments.length === 0)}
            className="px-4 sm:px-6 rounded-lg bg-cyan-600/20 border border-cyan-500/50 text-cyan-400 font-bold tracking-widest hover:bg-cyan-600/40 hover:text-cyan-200 hover:shadow-[0_0_15px_rgba(34,211,238,0.4)] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            执行
          </button>
        </div>
      </div>
    </div>
  );
}
