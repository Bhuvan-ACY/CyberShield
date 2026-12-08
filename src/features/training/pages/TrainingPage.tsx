import React, { useState } from 'react';
import { ScenarioSimulator } from '../components/ScenarioSimulator';
import { QuizSession } from '../components/QuizSession';
import { Tabs, TabItem } from '@/components/ui/Tabs';
import { Award, Smartphone, CheckSquare } from 'lucide-react';

export const TrainingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('simulator');

  const tabs: TabItem[] = [
    { id: 'simulator', label: 'Interactive Scam Simulator', icon: <Smartphone className="h-4 w-4" /> },
    { id: 'quiz', label: '10-Question Knowledge Quiz', icon: <CheckSquare className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container border border-outline-variant text-label-md font-mono text-primary">
          <Award className="h-3.5 w-3.5 text-tertiary-container" />
          <span>Interactive Defensive Training</span>
        </div>
        <h1 className="font-mono text-headline-lg sm:text-4xl font-bold tracking-tight text-text-primary">
          Cybersecurity Practice &amp; Simulations
        </h1>
        <p className="text-body-md text-on-surface-variant leading-relaxed">
          Spot scam warning signs on realistic messages and test your cyber hygiene.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center">
        <Tabs items={tabs} activeTab={activeTab} onChange={setActiveTab} />
      </div>

      {/* Active Experience */}
      <div>
        {activeTab === 'simulator' ? <ScenarioSimulator /> : <QuizSession />}
      </div>
    </div>
  );
};
