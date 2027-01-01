import React, { useState } from 'react';
import { CheckCircle2, Loader2, Play } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import FarmScene from './components/FarmScene';
import Dashboard from './components/Dashboard';
import SystemArchitecture from './components/SystemArchitecture';
import WorkingPrinciple from './components/WorkingPrinciple';
import TestingSection from './components/TestingSection';
import TeamSection from './components/TeamSection';
import Footer from './components/Footer';
import { useIrrigationSimulation } from './hooks/useIrrigationSimulation';

export default function App() {
  const { simState, demoState, voice, history, statusMessage, actions } =
    useIrrigationSimulation();
  const [presentationMode, setPresentationMode] = useState(false);

  const handleStartSimulation = () => {
    actions.runIrrigationDemo();
    document.getElementById('model-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRunScenario = (scenario) => {
    actions.applyScenario(scenario);
    document.getElementById('model-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-[#f6f7f4] text-stone-900">
      <Navbar paused={simState.paused} />

      <main>
        <Hero simState={simState} onStartSimulation={handleStartSimulation} />

        {/* Interactive 3D Miniature IoT Farm */}
        <section id="model-section" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-forest-800">
                Interactive 3D Engineering Model
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
                Miniature Smart Irrigation &amp; IoT Control Farm
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                Rotate, zoom, or click any component to inspect its input, output, and live simulated status.
              </p>
            </div>

            <button
              type="button"
              onClick={demoState.active ? actions.cancelDemo : actions.runIrrigationDemo}
              className={`btn-tactile inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs sm:text-sm font-extrabold shadow-sm ${
                demoState.active
                  ? 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                  : 'bg-forest-900 text-white hover:bg-emerald-800'
              }`}
            >
              {demoState.active ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  RUNNING ({demoState.stage}/{demoState.totalStages}) – CANCEL
                </>
              ) : demoState.completed ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  RUN COMPLETE DEMONSTRATION
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  RUN COMPLETE DEMONSTRATION
                </>
              )}
            </button>
          </div>

          <FarmScene
            simState={simState}
            demoState={demoState}
            voice={voice}
            onRunDemo={actions.runIrrigationDemo}
            onCancelDemo={actions.cancelDemo}
            presentationMode={presentationMode}
            onTogglePresentation={() => setPresentationMode((v) => !v)}
          />
        </section>

        <Dashboard
          simState={simState}
          history={history}
          statusMessage={statusMessage}
          actions={actions}
        />

        <SystemArchitecture />
        <WorkingPrinciple />
        <TestingSection onRunScenario={handleRunScenario} actions={actions} />
        <TeamSection />
      </main>

      <Footer />
    </div>
  );
}
