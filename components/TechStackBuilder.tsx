import React, { useEffect, useState } from 'react';
import { StartupIdea, ArchitecturePlan, AppView } from '../types';
import { generateArchitecturePlan } from '../services/geminiService';
import { Loader2, Server, Layout, Database, TrendingUp, AlertTriangle } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

interface TechStackBuilderProps {
  selectedIdea: StartupIdea | null;
  onNavigate: (view: AppView) => void;
}

export const TechStackBuilder: React.FC<TechStackBuilderProps> = ({ selectedIdea, onNavigate }) => {
  const [plan, setPlan] = useState<ArchitecturePlan | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedIdea && !plan) {
      loadPlan();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIdea]);

  const loadPlan = async () => {
    if (!selectedIdea) return;
    setLoading(true);
    try {
      const result = await generateArchitecturePlan(selectedIdea);
      setPlan(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!selectedIdea) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <AlertTriangle className="w-12 h-12 mb-4 text-yellow-500" />
        <p>Please select an idea first.</p>
        <button onClick={() => onNavigate(AppView.IDEATION)} className="text-indigo-400 mt-2 hover:underline">Return to Ideation</button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-6">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
          <Loader2 className="w-16 h-16 text-indigo-500 animate-spin relative z-10" />
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-xl font-bold text-white">Architecting Solution</h3>
          <p className="text-slate-400">Gemini 3.0 Pro is analyzing market viability and technical constraints...</p>
        </div>
      </div>
    );
  }

  if (!plan) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Technical Blueprint</h2>
          <p className="text-slate-400 text-sm">Generated for: <span className="text-indigo-400">{selectedIdea.title}</span></p>
        </div>
        <div className="flex items-center gap-3 bg-slate-800 rounded-lg p-3 border border-slate-700">
          <div className="text-right">
            <p className="text-xs text-slate-500 uppercase font-bold">Viability Score</p>
            <p className={`text-2xl font-black ${plan.viabilityScore > 80 ? 'text-green-400' : plan.viabilityScore > 50 ? 'text-yellow-400' : 'text-red-400'}`}>
              {plan.viabilityScore}/100
            </p>
          </div>
          <TrendingUp className="w-8 h-8 text-slate-600" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Architecture Stack */}
        <div className="space-y-6">
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-white mb-4">
              <Layout className="w-5 h-5 text-cyan-400" /> Frontend Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {plan.frontend.map((item, i) => (
                <span key={i} className="px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-cyan-200 text-sm">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-white mb-4">
              <Server className="w-5 h-5 text-purple-400" /> Backend Services
            </h3>
            <div className="flex flex-wrap gap-2">
              {plan.backend.map((item, i) => (
                <span key={i} className="px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-purple-200 text-sm">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-white mb-4">
              <Database className="w-5 h-5 text-emerald-400" /> Data & AI
            </h3>
             <div className="space-y-3">
               <div>
                <p className="text-xs text-slate-500 uppercase mb-1">Data Model</p>
                <div className="flex flex-wrap gap-2">
                  {plan.dataModel.map((item, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-emerald-200 text-sm">
                      {item}
                    </span>
                  ))}
                </div>
               </div>
               <div className="pt-2 border-t border-slate-700/50">
                 <p className="text-xs text-slate-500 uppercase mb-1">Gemini Integration Strategy</p>
                 <p className="text-sm text-slate-300 italic">"{plan.geminiIntegration}"</p>
               </div>
             </div>
          </div>
        </div>

        {/* Viability Chart */}
        <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-6">Market Viability Analysis</h3>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={plan.marketAnalysis} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" width={100} tick={{fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f8fafc' }}
                  cursor={{fill: '#334155', opacity: 0.4}}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
                  {plan.marketAnalysis.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.value > 70 ? '#4ade80' : entry.value > 40 ? '#facc15' : '#f87171'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 p-4 bg-indigo-900/20 border border-indigo-500/20 rounded-lg">
             <p className="text-sm text-indigo-300 text-center">
               This analysis uses Gemini's reasoning to predict potential bottlenecks before you write a single line of code.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};
