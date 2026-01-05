import React, { useState } from 'react';
import { generateBrief } from '../services/geminiService';
import { FileText, Loader2, Copy } from 'lucide-react';

const BriefGenerator: React.FC = () => {
  const [client, setClient] = useState('');
  const [type, setType] = useState('Social Media');
  const [message, setMessage] = useState('');
  const [tone, setTone] = useState('Professional');
  
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!client || !message) return;
    setLoading(true);
    const generated = await generateBrief(client, type, message, tone);
    setResult(generated);
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      <div className="p-4 border-b border-slate-100">
        <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-pink-500" />
            Auto-Brief Generator
        </h3>
        <p className="text-xs text-slate-500 mt-1">Select parameters to generate an email-ready brief.</p>
      </div>

      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Client Name</label>
                <input 
                    type="text" 
                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 focus:outline-none"
                    placeholder="e.g. Netflix"
                    value={client}
                    onChange={e => setClient(e.target.value)}
                />
            </div>
            <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
                <select 
                    className="w-full p-2 border border-slate-200 rounded-lg text-sm"
                    value={type}
                    onChange={e => setType(e.target.value)}
                >
                    <option>Social Media Post</option>
                    <option>Video Ad Script</option>
                    <option>Email Newsletter</option>
                    <option>Blog Post</option>
                </select>
            </div>
        </div>

        <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Key Message / Objective</label>
            <textarea 
                className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 focus:outline-none h-20 resize-none"
                placeholder="What do we need to communicate?"
                value={message}
                onChange={e => setMessage(e.target.value)}
            />
        </div>

        <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Tone</label>
            <div className="flex gap-2">
                {['Professional', 'Witty', 'Urgent', 'Emotional'].map(t => (
                    <button 
                        key={t}
                        onClick={() => setTone(t)}
                        className={`text-xs px-3 py-1.5 rounded-full border ${tone === t ? 'bg-pink-50 border-pink-500 text-pink-700' : 'bg-white border-slate-200 text-slate-600'}`}
                    >
                        {t}
                    </button>
                ))}
            </div>
        </div>

        <button 
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-slate-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-slate-800 disabled:opacity-50 flex items-center justify-center gap-2"
        >
            {loading && <Loader2 className="animate-spin w-4 h-4" />}
            Generate Brief
        </button>

        {result && (
            <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-slate-500 uppercase">Preview</span>
                    <button className="text-slate-400 hover:text-slate-600">
                        <Copy size={14} />
                    </button>
                </div>
                <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                    {result}
                </pre>
            </div>
        )}
      </div>
    </div>
  );
};

export default BriefGenerator;
