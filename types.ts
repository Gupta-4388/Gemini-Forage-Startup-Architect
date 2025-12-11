export enum AppView {
  IDEATION = 'IDEATION',
  REFINEMENT = 'REFINEMENT',
  ARCHITECTURE = 'ARCHITECTURE'
}

export interface StartupIdea {
  id: string;
  title: string;
  tagline: string;
  description: string;
  targetAudience: string;
  geminiFeature: string; // How it specifically uses Gemini
}

export interface RefinedPrompt {
  role: string;
  context: string;
  task: string;
  constraints: string[];
  outputFormat: string;
}

export interface ArchitecturePlan {
  frontend: string[];
  backend: string[];
  geminiIntegration: string;
  dataModel: string[];
  viabilityScore: number; // 0-100
  marketAnalysis: { name: string; value: number }[]; // For chart
}
