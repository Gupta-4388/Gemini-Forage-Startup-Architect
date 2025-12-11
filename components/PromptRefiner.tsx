import React, { useState, useEffect } from 'react';
import { Loader2, Copy, Check, Terminal, Cpu, Play } from 'lucide-react';
import { StartupIdea, RefinedPrompt, AppView } from '../types';
import { refinePromptToPrototype } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface PromptRefinerProps {
  selectedIdea: StartupIdea | null;
  onNavigate: (view: AppView) => void;
}

export const PromptRefiner: React.FC<PromptRefinerProps> = ({ selectedIdea, onNavigate }) => {
  const [refinedPrompt, setRefinedPrompt] = useState<RefinedPrompt | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (selectedIdea && !refinedPrompt) {
      generateRefinement();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIdea]);

  const generateRefinement = async () => {
    if (!selectedIdea) return;
    setLoading(true);
    try {
      const result = await refinePromptToPrototype(selectedIdea);
      setRefinedPrompt(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!refinedPrompt) return;
    const text = `
Role: ${refinedPrompt.role}
Context: ${refinedPrompt.context}
Task: ${refinedPrompt.task}
Constraints:
${refinedPrompt.constraints.map(c => `- ${c}`).join('\n')}
Output Format: ${refinedPrompt.outputFormat}
    `.trim();
    
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!selectedIdea) {
    return (
      <div className="text-center py-20">
        <Cpu className="w-16 h-16 text-slate-700 mx-auto mb-4" />
        <h3 className="text-xl text-slate-400">No idea selected.</h3>
        <button 
          onClick={() => onNavigate(AppView.IDEATION)}
          className="mt-4 text-indigo-400 hover:text-indigo-300 underline"
        >
          Go back to Ideation
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
      {/* Left Panel: Context */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h3 className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Selected Concept</h3>
          <h2 className="text-xl font-bold text-white mb-2">{selectedIdea.title}</h2>
          <p className="text-slate-400 text-sm mb-4">{selectedIdea.description}</p>
          <div className="bg-slate-900/50 p-3 rounded border border-slate-700/50">
            <span className="text-xs text-indigo-400 block mb-1">Gemini Power-Up</span>
            <p className="text-xs text-slate-300">{selectedIdea.geminiFeature}</p>
          </div>
        </div>

        <button
          onClick={() => onNavigate(AppView.ARCHITECTURE)}
          disabled={!refinedPrompt}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Play className="w-5 h-5 fill-current" />
          Generate Architecture
        </button>
      </div>

      {/* Right Panel: The Refined Prompt */}
      <div className="lg:col-span-2">
        <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden flex flex-col h-full min-h-[500px]">
          <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-indigo-400" />
              <h3 className="font-mono text-sm text-slate-300">System_Prompt_v1.0</h3>
            </div>
            {refinedPrompt && (
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-2 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
              >
                {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied' : 'Copy Prompt'}
              </button>
            )}
          </div>

          <div className="p-6 flex-1 relative overflow-y-auto">
            {loading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-900/50 backdrop-blur-sm z-10">
                <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                <p className="text-indigo-400 animate-pulse">Engaging Gemini 2.5 Flash...</p>
              </div>
            ) : refinedPrompt ? (
              <div className="space-y-6 font-mono text-sm text-slate-300">
                <div>
                  <span className="text-purple-400"># ROLE</span>
                  <div className="mt-1 p-3 bg-slate-800/50 rounded border border-slate-800">
                    <ReactMarkdown>{refinedPrompt.role}</ReactMarkdown>
                  </div>
                </div>

                <div>
                  <span className="text-purple-400"># CONTEXT</span>
                  <div className="mt-1 p-3 bg-slate-800/50 rounded border border-slate-800">
                    <ReactMarkdown>{refinedPrompt.context}</ReactMarkdown>
                  </div>
                </div>

                <div>
                  <span className="text-purple-400"># TASK</span>
                  <div className="mt-1 p-3 bg-slate-800/50 rounded border border-slate-800">
                    <ReactMarkdown>{refinedPrompt.task}</ReactMarkdown>
                  </div>
                </div>

                <div>
                  <span className="text-purple-400"># CONSTRAINTS</span>
                  <ul className="mt-1 space-y-1 list-disc list-inside text-slate-400">
                    {refinedPrompt.constraints.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-600">
                Waiting for generation...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
