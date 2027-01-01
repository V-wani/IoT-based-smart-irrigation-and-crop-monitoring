import React from 'react';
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
  const { simState, demoState, history, statusMessage, actions } = useIrrigationSimulation();

  const handleStartSimulation = () => {
    actions.runIrrigationDemo();
    document.getElementById('model-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRunScenario = (scenario) => {
    actions.applyScenario(scenario);
    document.getElementById('model-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-[#f6f8f6] text-slate-900">
      {/* Subtle ambient background accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-96 bg-gradient-to-b from-emerald-50/60 to-transparent"
      />

      <Navbar paused={simState.paused} />

      <main>
        <Hero simState={simState} onStartSimulation={handleStartSimulation} />

        {/* Interactive 3D Miniature IoT Farm */}
        <section id="model-section" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Interactive 3D Engineering Model
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Miniature Smart Irrigation &amp; IoT Control Farm
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Hover or click any 3D component (ESP32, Relay, Pump, Tank, Sensors) to inspect its I/O &amp; live status.
              </p>
            </div>

            <button
              type="button"
              onClick={demoState.active ? actions.cancelDemo : actions.runIrrigationDemo}
              className={`btn-tactile inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold shadow-md ${
                demoState.active
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-forest-900 text-white hover:bg-emerald-700'
              }`}
            >
              {demoState.active ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  DEMO RUNNING (STAGE {demoState.stage}/7) – CANCEL
                </>
              ) : demoState.completed ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  RUN IRRIGATION DEMO
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  RUN IRRIGATION DEMO
                </>
              )}
            </button>
          </div>

          <FarmScene
            simState={simState}
            demoState={demoState}
            onRunDemo={actions.runIrrigationDemo}
            onCancelDemo={actions.cancelDemo}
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
