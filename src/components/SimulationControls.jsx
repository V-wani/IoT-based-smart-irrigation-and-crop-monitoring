import React from 'react';
import {
  Droplet,
  Pause,
  Play,
  Power,
  RotateCcw,
  Sliders,
  Square,
  Sun,
  Waves,
} from 'lucide-react';

export default function SimulationControls({ simState, actions }) {
  const sliders = [
    {
      label: 'Soil Moisture',
      value: simState.soilMoisture,
      min: 0,
      max: 100,
      unit: '%',
      onChange: actions.setSoilMoisture,
    },
    {
      label: 'Temperature',
      value: simState.temperature,
      min: 10,
      max: 50,
      unit: '°C',
      onChange: actions.setTemperature,
    },
    {
      label: 'Air Humidity',
      value: simState.humidity,
      min: 0,
      max: 100,
      unit: '%',
      onChange: actions.setHumidity,
    },
    {
      label: 'Water Tank Level',
      value: simState.tankLevel,
      min: 0,
      max: 100,
      unit: '%',
      onChange: actions.setTankLevel,
    },
    {
      label: 'Irrigation Start Threshold',
      value: simState.startThreshold,
      min: 10,
      max: 60,
      unit: '%',
      onChange: actions.setStartThreshold,
    },
    {
      label: 'Irrigation Stop Threshold',
      value: simState.stopThreshold,
      min: 20,
      max: 80,
      unit: '%',
      onChange: actions.setStopThreshold,
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <Sliders className="h-5 w-5 text-forest-800" />
          <div>
            <h3 className="text-base font-bold text-slate-900">
              IoT Simulation &amp; Control Panel
            </h3>
            <p className="text-xs text-slate-500">
              Adjust environmental conditions, thresholds, or switch between Automatic and Manual modes
            </p>
          </div>
        </div>

        {/* Operating Mode Switch */}
        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => actions.setMode('automatic')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              simState.mode === 'automatic'
                ? 'bg-forest-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Automatic Mode
          </button>
          <button
            type="button"
            onClick={() => actions.setMode('manual')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              simState.mode === 'manual'
                ? 'bg-forest-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Manual Mode
          </button>
        </div>
      </div>

      {/* Manual Mode Controls */}
      {simState.mode === 'manual' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
          <div>
            <p className="text-xs font-bold text-forest-950">Manual Pump Override Active</p>
            <p className="text-[11px] text-forest-800">
              Tank-empty safety protection remains enforced even in manual mode.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={simState.tankLevel <= 0}
              onClick={actions.startManualPump}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Power className="h-3.5 w-3.5" />
              Start Pump
            </button>
            <button
              type="button"
              onClick={actions.stopManualPump}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-slate-900"
            >
              <Square className="h-3.5 w-3.5" />
              Stop Pump
            </button>
          </div>
        </div>
      )}

      {/* Parameter Sliders */}
      <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
        {sliders.map((item) => (
          <div key={item.label}>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">{item.label}</span>
              <span className="font-mono font-bold text-forest-900">
                {Number(item.value).toFixed(item.label.includes('Threshold') ? 0 : 1)}
                {item.unit}
              </span>
            </div>
            <input
              type="range"
              min={item.min}
              max={item.max}
              step={1}
              value={item.value}
              onChange={(e) => item.onChange(Number(e.target.value))}
              className="aquagrow-slider w-full"
            />
          </div>
        ))}
      </div>

      {/* Quick Test Scenarios */}
      <div className="mt-6 border-t border-slate-100 pt-4">
        <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          Quick Test Scenarios
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => actions.applyScenario('dry_soil')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
          >
            <Sun className="h-3.5 w-3.5" />
            Dry Soil (20%)
          </button>
          <button
            type="button"
            onClick={() => actions.applyScenario('wet_soil')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100"
          >
            <Waves className="h-3.5 w-3.5" />
            Wet Soil (65%)
          </button>
          <button
            type="button"
            onClick={() => actions.applyScenario('empty_tank')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-900 transition hover:bg-red-100"
          >
            <Droplet className="h-3.5 w-3.5" />
            Empty Tank (0%)
          </button>
          <button
            type="button"
            onClick={() => actions.applyScenario('normal')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
          >
            Normal Conditions
          </button>
          <button
            type="button"
            onClick={actions.togglePause}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              simState.paused
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-800 text-white hover:bg-slate-900'
            }`}
          >
            {simState.paused ? (
              <>
                <Play className="h-3.5 w-3.5" /> Resume Simulation
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" /> Pause Simulation
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => actions.applyScenario('reset')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset System
          </button>
        </div>
      </div>
    </div>
  );
}
