import React from 'react';
import { AlertTriangle } from 'lucide-react';
import SensorCards from './SensorCards';
import SensorCharts from './SensorCharts';
import SimulationControls from './SimulationControls';
import SoilMoistureControls from './SoilMoistureControls';
import QuickScenarios from './QuickScenarios';

export default function Dashboard({ simState, history, statusMessage, actions }) {
  return (
    <section id="monitoring" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Live IoT Monitoring Dashboard
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Real-Time Sensor Telemetry &amp; Control
          </h2>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm">
          Controller Status: <span className="text-forest-800">{statusMessage}</span>
        </div>
      </div>

      {/* Tank-Empty Safety Warning Banner */}
      {simState.tankEmptyWarning && (
        <div className="animate-popover mb-6 flex items-center gap-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-3.5 text-red-900 shadow-sm">
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
          <div className="text-sm font-bold">
            Water tank empty – irrigation stopped
            <span className="ml-2 font-normal text-red-700">
              (Pump is locked in both Automatic and Manual modes until water level is restored above 0%.)
            </span>
          </div>
        </div>
      )}

      {/* 7 Live Telemetry Cards */}
      <SensorCards simState={simState} history={history} />

      {/* Dedicated Soil Moisture Controls + Quick Scenarios */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SoilMoistureControls
            soilMoisture={simState.soilMoisture}
            startThreshold={simState.startThreshold}
            stopThreshold={simState.stopThreshold}
            onAdjustMoisture={actions.adjustSoilMoisture}
            onSetMoisture={actions.setSoilMoisture}
          />
        </div>
        <div className="lg:col-span-7">
          <SensorCharts history={history} />
        </div>
      </div>

      {/* Environment & Controller Settings */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SimulationControls simState={simState} actions={actions} />
        </div>
        <div className="lg:col-span-7">
          <QuickScenarios simState={simState} onApplyScenario={actions.applyScenario} />
        </div>
      </div>
    </section>
  );
}
