import React from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Cpu,
  Droplets,
  Gauge,
  Minus,
  Power,
  Thermometer,
  Wind,
  Zap,
} from 'lucide-react';

function TrendBadge({ delta, unit = '%' }) {
  if (Math.abs(delta) < 0.05) {
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-stone-400">
        <Minus className="h-3 w-3" /> Stable
      </span>
    );
  }
  const positive = delta > 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 font-mono text-[10px] font-bold tabular-nums ${
        positive ? 'text-emerald-600' : 'text-amber-600'
      }`}
    >
      {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {positive ? '+' : ''}
      {delta.toFixed(1)}
      {unit}
    </span>
  );
}

export default function SensorCards({ simState, demoState, history = [] }) {
  const prevPoint = history.length >= 2 ? history[history.length - 2] : null;
  const moistureDelta = prevPoint ? simState.soilMoisture - prevPoint.soilMoisture : 0;
  const tankDelta = prevPoint ? simState.tankLevel - prevPoint.tankLevel : 0;

  const activeHighlight = demoState?.active ? demoState.highlightedComponent : null;
  const stage = demoState?.active ? demoState.stage : 0;

  const isMoistureHighlighted =
    activeHighlight === 'soil_sensor' || activeHighlight === 'crops' || stage === 8 || stage === 9;
  const isDhtHighlighted = activeHighlight === 'dht22' || stage === 3;
  const isTankHighlighted = activeHighlight === 'water_tank' || stage === 8 || stage === 10;
  const isPumpHighlighted = activeHighlight === 'water_pump' || stage === 6 || stage === 9;
  const isRelayHighlighted = activeHighlight === 'relay' || stage === 5 || stage === 9;
  const isEspHighlighted = activeHighlight === 'esp32' || stage === 4;

  const highlightRing = (active) =>
    active
      ? 'border-amber-400 ring-2 ring-amber-400/40 bg-amber-50/30 shadow-md'
      : 'border-stone-200 bg-white hover:border-emerald-200';

  const moistureStatus =
    simState.soilMoisture < simState.startThreshold
      ? { label: 'Dry – Needs Water', tone: 'amber' }
      : simState.soilMoisture >= simState.stopThreshold
        ? { label: 'Optimal Hydration', tone: 'emerald' }
        : { label: 'Hysteresis Band', tone: 'sky' };

  const tankStatus =
    simState.tankLevel <= 0
      ? { label: 'Empty – Locked', tone: 'red' }
      : simState.tankLevel < 25
        ? { label: 'Low Reserve', tone: 'amber' }
        : { label: 'Available', tone: 'sky' };

  const toneClasses = {
    emerald: 'border-emerald-200 bg-emerald-50/70 text-emerald-800',
    sky: 'border-sky-200 bg-sky-50/70 text-sky-800',
    amber: 'border-amber-200 bg-amber-50/70 text-amber-800',
    red: 'border-red-300 bg-red-50 text-red-800',
    slate: 'border-stone-200 bg-stone-50 text-stone-700',
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
      {/* Soil Moisture */}
      <div className={`rounded-2xl border p-4 shadow-sm transition-all ${highlightRing(isMoistureHighlighted)}`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-stone-500">Soil Moisture</span>
          <Droplets className="h-4 w-4 text-sky-600" />
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <span className="font-mono text-2xl font-bold tabular-nums text-stone-900">
            {simState.soilMoisture.toFixed(1)}%
          </span>
          <TrendBadge delta={moistureDelta} />
        </div>
        <span
          className={`mt-2 inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${toneClasses[moistureStatus.tone]}`}
        >
          {moistureStatus.label}
        </span>
      </div>

      {/* Temperature */}
      <div className={`rounded-2xl border p-4 shadow-sm transition-all ${highlightRing(isDhtHighlighted)}`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-stone-500">Temperature</span>
          <Thermometer className="h-4 w-4 text-amber-600" />
        </div>
        <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-stone-900">
          {simState.temperature.toFixed(1)}°C
        </div>
        <span className="mt-2 inline-block rounded-full border border-stone-200 bg-stone-50 px-2 py-0.5 text-[11px] font-semibold text-stone-600">
          DHT22 Ambient
        </span>
      </div>

      {/* Air Humidity */}
      <div className={`rounded-2xl border p-4 shadow-sm transition-all ${highlightRing(isDhtHighlighted)}`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-stone-500">Air Humidity</span>
          <Wind className="h-4 w-4 text-teal-600" />
        </div>
        <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-stone-900">
          {simState.humidity.toFixed(1)}%
        </div>
        <span className="mt-2 inline-block rounded-full border border-stone-200 bg-stone-50 px-2 py-0.5 text-[11px] font-semibold text-stone-600">
          Relative RH
        </span>
      </div>

      {/* Water Tank Level */}
      <div className={`rounded-2xl border p-4 shadow-sm transition-all ${highlightRing(isTankHighlighted)}`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-stone-500">Water Tank Level</span>
          <Gauge className="h-4 w-4 text-sky-600" />
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <span className="font-mono text-2xl font-bold tabular-nums text-stone-900">
            {simState.tankLevel.toFixed(1)}%
          </span>
          <TrendBadge delta={tankDelta} />
        </div>
        <span
          className={`mt-2 inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${toneClasses[tankStatus.tone]}`}
          title="Simulated water availability input"
        >
          {tankStatus.label}
        </span>
      </div>

      {/* Water Pump Status */}
      <div className={`rounded-2xl border p-4 shadow-sm transition-all ${highlightRing(isPumpHighlighted)}`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-stone-500">Water Pump</span>
          <Power
            className={`h-4 w-4 ${
              simState.tankEmptyWarning
                ? 'text-red-600'
                : simState.pumpOn
                  ? 'text-emerald-600'
                  : 'text-stone-400'
            }`}
          />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span
            className={`h-3 w-3 rounded-full ${
              simState.tankEmptyWarning
                ? 'bg-red-500 animate-pulse'
                : simState.pumpOn
                  ? 'bg-emerald-500 animate-pulse'
                  : 'bg-stone-400'
            }`}
          />
          <span className="font-mono text-2xl font-bold tabular-nums text-stone-900">
            {simState.pumpOn ? 'ON' : 'OFF'}
          </span>
        </div>
        <span
          className={`mt-2 inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
            simState.tankEmptyWarning
              ? toneClasses.red
              : simState.pumpOn
                ? toneClasses.emerald
                : toneClasses.slate
          }`}
        >
          {simState.tankEmptyWarning ? 'Tank Empty Lock' : simState.pumpOn ? 'Irrigating' : 'Standby'}
        </span>
      </div>

      {/* Relay Module Status */}
      <div className={`rounded-2xl border p-4 shadow-sm transition-all ${highlightRing(isRelayHighlighted)}`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-stone-500">Relay Module</span>
          <Zap className={`h-4 w-4 ${simState.relayOn ? 'text-amber-500' : 'text-stone-400'}`} />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span
            className={`h-3 w-3 rounded-full ${
              simState.relayOn ? 'bg-emerald-500' : 'bg-stone-400'
            }`}
          />
          <span className="font-mono text-2xl font-bold tabular-nums text-stone-900">
            {simState.relayOn ? 'ON' : 'OFF'}
          </span>
        </div>
        <span
          className={`mt-2 inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
            simState.relayOn ? toneClasses.emerald : toneClasses.slate
          }`}
        >
          {simState.relayOn ? 'Energized' : 'De-energized'}
        </span>
      </div>

      {/* Operating Mode */}
      <div className={`rounded-2xl border p-4 shadow-sm transition-all ${highlightRing(isEspHighlighted)}`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-stone-500">Operating Mode</span>
          <Cpu className="h-4 w-4 text-forest-800" />
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          <Activity className="h-4 w-4 text-emerald-600" />
          <span className="text-lg font-bold capitalize text-stone-900">{simState.mode}</span>
        </div>
        <span className="mt-2 inline-block rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-forest-900">
          {simState.mode === 'automatic' ? 'Hysteresis Auto' : 'Manual Override'}
        </span>
      </div>
    </div>
  );
}
