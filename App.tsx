import React, { useState } from 'react';
import { Header } from './components/Header';
import { IdeaGenerator } from './components/IdeaGenerator';
import { PromptRefiner } from './components/PromptRefiner';
import { TechStackBuilder } from './components/TechStackBuilder';
import { AppView, StartupIdea } from './types';

function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.IDEATION);
  const [selectedIdea, setSelectedIdea] = useState<StartupIdea | null>(null);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header currentView={currentView} setView={setCurrentView} />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {currentView === AppView.IDEATION && (
          <IdeaGenerator 
            onSelectIdea={(idea) => {
              setSelectedIdea(idea);
            }} 
            onNavigate={setCurrentView}
          />
        )}
        
        {currentView === AppView.REFINEMENT && (
          <PromptRefiner 
            selectedIdea={selectedIdea} 
            onNavigate={setCurrentView}
          />
        )}
        
        {currentView === AppView.ARCHITECTURE && (
          <TechStackBuilder 
            selectedIdea={selectedIdea}
            onNavigate={setCurrentView}
          />
        )}
      </main>

      <footer className="border-t border-slate-800 py-6 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>Built with Gemini 2.5 Flash & 3.0 Pro Thinking Model</p>
          <p className="mt-1 opacity-50">"Prompt to Prototype" Accelerator Tool</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
