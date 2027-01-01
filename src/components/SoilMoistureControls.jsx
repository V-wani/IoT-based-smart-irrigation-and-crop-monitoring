import React from 'react';
import { Droplets, Minus, Plus } from 'lucide-react';

export default function SoilMoistureControls({
  soilMoisture,
  startThreshold,
  stopThreshold,
  onAdjustMoisture,
  onSetMoisture,
}) {
  const stepButtons = [
    { label: '-10%', delta: -10, icon: Minus },
    { label: '-5%', delta: -5, icon: Minus },
    { label: '+5%', delta: 5, icon: Plus },
    { label: '+10%', delta: 10, icon: Plus },
  ];

  const presetButtons = [
    { label: '20%', value: 20, desc: 'Dry' },
    { label: '35%', value: 35, desc: 'Start' },
    { label: '45%', value: 45, desc: 'Stop' },
    { label: '65%', value: 65, desc: 'Wet' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-sky-100 p-2 text-sky-700">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Soil Moisture Control</h3>
            <p className="text-xs text-slate-500">
              Adjust root-zone moisture to observe soil color, pump logic, and telemetry
            </p>
          </div>
        </div>

        <div className="flex items-baseline gap-1 rounded-xl bg-slate-100 px-3.5 py-1.5">
          <span className="font-mono text-2xl font-extrabold tabular-nums text-forest-900">
            {soilMoisture.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Range Slider 0-100% */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
          <span>Dry (0%)</span>
          <span className="font-medium text-slate-700">
            Start &lt; {startThreshold}% • Stop ≥ {stopThreshold}%
          </span>
          <span>Saturated (100%)</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={soilMoisture}
          onChange={(e) => onSetMoisture(Number(e.target.value))}
          aria-label="Soil Moisture Slider"
          className="aquagrow-slider w-full"
        />
      </div>

      {/* Step +/- Buttons */}
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-2">
        <div>
          <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Incremental Adjustment
          </span>
          <div className="grid grid-cols-4 gap-2">
            {stepButtons.map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => onAdjustMoisture(btn.delta)}
                className="btn-tactile rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 font-mono text-xs font-bold tabular-nums text-slate-800 hover:border-emerald-300 hover:bg-emerald-50 hover:text-forest-900"
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Preset Buttons */}
        <div>
          <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Direct Setpoints
          </span>
          <div className="grid grid-cols-4 gap-2">
            {presetButtons.map((btn) => {
              const isCurrent = Math.round(soilMoisture) === btn.value;
              return (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => onSetMoisture(btn.value)}
                  className={`btn-tactile flex flex-col items-center rounded-xl border px-2 py-1.5 text-center ${
                    isCurrent
                      ? 'border-forest-900 bg-forest-900 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300 hover:bg-emerald-50'
                  }`}
                >
                  <span className="font-mono text-xs font-bold tabular-nums">{btn.label}</span>
                  <span
                    className={`text-[10px] ${
                      isCurrent ? 'text-emerald-200' : 'text-slate-500'
                    }`}
                  >
                    {btn.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
