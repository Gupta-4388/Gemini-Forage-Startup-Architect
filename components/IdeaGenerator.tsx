import React, { useState } from 'react';
import { Search, Loader2, ArrowRight, Lightbulb } from 'lucide-react';
import { generateStartupIdeas } from '../services/geminiService';
import { StartupIdea, AppView } from '../types';

interface IdeaGeneratorProps {
  onSelectIdea: (idea: StartupIdea) => void;
  onNavigate: (view: AppView) => void;
}

export const IdeaGenerator: React.FC<IdeaGeneratorProps> = ({ onSelectIdea, onNavigate }) => {
  const [domain, setDomain] = useState('');
  const [ideas, setIdeas] = useState<StartupIdea[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim()) return;

    setLoading(true);
    setError('');
    setIdeas([]);

    try {
      const generatedIdeas = await generateStartupIdeas(domain);
      setIdeas(generatedIdeas);
    } catch (err) {
      setError('Failed to generate ideas. Please check your API key and try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (idea: StartupIdea) => {
    onSelectIdea(idea);
    onNavigate(AppView.REFINEMENT);
  };

  const suggestions = [
    'EdTech & Personalized Learning',
    'Sustainable Energy Monitoring',
    'Healthcare Diagnostic Assistance',
    'Accessibility Tools for Visually Impaired'
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center space-y-4">
        <h2 className="text-3xl md:text-4xl font-bold text-white">
          Ignite Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500">Next Big Thing</span>
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto">
          Use Gemini 2.5 Flash to brainstorm winning hackathon ideas tailored to your interests.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="relative max-w-2xl mx-auto">
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative flex items-center bg-slate-900 rounded-lg border border-slate-700 p-2">
            <Search className="w-5 h-5 text-slate-500 ml-3 mr-3" />
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="Enter a domain (e.g., 'Financial Literacy for Gen Z')"
              className="w-full bg-transparent text-white placeholder-slate-500 focus:outline-none py-2"
            />
            <button
              type="submit"
              disabled={loading || !domain.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Generate'}
            </button>
          </div>
        </div>
      </form>

      {!ideas.length && !loading && (
        <div className="flex flex-wrap justify-center gap-3">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => setDomain(s)}
              className="text-xs sm:text-sm px-4 py-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-900/20 border border-red-500/50 text-red-300 rounded-lg text-center">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ideas.map((idea, index) => (
          <div
            key={index}
            className="group relative bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-indigo-500/50 rounded-xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/10 flex flex-col"
          >
            <div className="mb-4">
              <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Lightbulb className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{idea.title}</h3>
              <p className="text-sm text-indigo-400 font-medium mb-3">{idea.tagline}</p>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">{idea.description}</p>
            </div>
            
            <div className="mt-auto space-y-4">
              <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Gemini Edge</span>
                <p className="text-xs text-slate-300 mt-1">{idea.geminiFeature}</p>
              </div>
              
              <button
                onClick={() => handleSelect(idea)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-700 hover:bg-indigo-600 text-white text-sm font-medium transition-colors"
              >
                Start Building <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
