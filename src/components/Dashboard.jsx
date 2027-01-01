import React from 'react';
import { AlertTriangle, Clock, Radio } from 'lucide-react';
import SensorCards from './SensorCards';
import SensorCharts from './SensorCharts';
import SimulationControls from './SimulationControls';
import SoilMoistureControls from './SoilMoistureControls';
import QuickScenarios from './QuickScenarios';

function formatElapsed(seconds = 0) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function Dashboard({ simState, demoState, simMeta, history, statusMessage, actions }) {
  return (
    <section id="monitoring" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-800">
            Live IoT Monitoring Dashboard
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-stone-900 sm:text-3xl">
            Real-Time Sensor Telemetry &amp; Control
          </h2>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 shadow-sm">
          Controller Status: <span className="text-forest-800">{statusMessage}</span>
        </div>
      </div>

      {/* Live Data Status Indicator Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-xs shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-2 font-bold text-forest-900">
            <Radio
              className={`h-4 w-4 ${
                simState.paused ? 'text-amber-500' : 'text-emerald-600 animate-pulse'
              }`}
            />
            {simState.paused ? 'SIMULATION PAUSED' : 'LIVE SIMULATION'}
          </span>

          <span className="inline-flex items-center gap-1.5 border-l border-stone-200 pl-4 font-mono tabular-nums text-stone-700">
            <Clock className="h-3.5 w-3.5 text-stone-400" />
            Sim Time: <strong>{formatElapsed(simMeta?.elapsedSeconds)}</strong>
          </span>

          <span className="border-l border-stone-200 pl-4 text-stone-700">
            Stage:{' '}
            <strong className="text-forest-900">
              {demoState?.active || demoState?.completed
                ? demoState.stageTitle
                : 'Continuous Monitoring'}
            </strong>
          </span>

          <span className="border-l border-stone-200 pl-4 font-mono tabular-nums text-stone-600">
            Last Update: <strong>{simMeta?.lastUpdated || '--:--:--'}</strong>
          </span>
        </div>

        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-600">
          Simulated live data — not connected to physical hardware
        </span>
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
      <SensorCards simState={simState} demoState={demoState} history={history} />

      {/* Dedicated Soil Moisture Controls + Live Graphs */}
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
          <SensorCharts history={history} simState={simState} demoState={demoState} />
        </div>
      </div>

      {/* Environment & Controller Settings + Quick Scenarios */}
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
