import React from 'react';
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
  const { simState, history, statusMessage, actions } = useIrrigationSimulation();

  const handleStartSimulation = () => {
    actions.applyScenario('dry_soil');
    document.getElementById('model-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRunScenario = (scenario) => {
    actions.applyScenario(scenario);
    document.getElementById('model-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#f6f8f6] text-slate-900">
      <Navbar paused={simState.paused} />

      <main>
        <Hero simState={simState} onStartSimulation={handleStartSimulation} />

        {/* Interactive 3D Miniature IoT Farm */}
        <section id="model-section" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Interactive 3D Engineering Model
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Miniature Smart Irrigation &amp; IoT Control Farm
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Click any 3D component (ESP32, Relay, Pump, Tank, Sensors) to inspect its role &amp; live status.
            </p>
          </div>

          <FarmScene simState={simState} />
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
