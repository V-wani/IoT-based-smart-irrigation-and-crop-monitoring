import React from 'react';
import { ArrowDown, Cpu, Droplets, Play, Sprout, Thermometer } from 'lucide-react';

export default function Hero({ simState, onStartSimulation }) {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-emerald-900/10 bg-gradient-to-br from-forest-950 via-forest-900 to-emerald-900 text-white"
    >
      {/* Subtle geometric background grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1 text-xs font-semibold text-emerald-200">
            <Cpu className="h-3.5 w-3.5" />
            Digital IoT Prototype Simulation • No Physical Hardware Required
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
            AquaGrow – Smart Irrigation, Smarter Agriculture
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-emerald-100/90 sm:text-lg">
            An intelligent IoT-based irrigation and crop monitoring system designed to optimise
            water usage through sensor-driven automation.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#model-section"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-forest-950 shadow-lg transition hover:bg-emerald-50"
            >
              <ArrowDown className="h-4 w-4" />
              Explore 3D Model
            </a>
            <button
              type="button"
              onClick={onStartSimulation}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/40 bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-400"
            >
              <Play className="h-4 w-4 fill-current" />
              Start Simulation
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-emerald-200/90">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Dual-Threshold Hysteresis Control
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400" />
              Real-Time 3D Drip Flow
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Tank-Empty Safety Interlock
            </span>
          </div>
        </div>

        {/* Live Telemetry Preview Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <div className="flex items-center gap-2">
                <Sprout className="h-5 w-5 text-emerald-300" />
                <span className="text-sm font-bold">Live Digital Twin Telemetry</span>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  simState.pumpOn
                    ? 'bg-emerald-400/20 text-emerald-200'
                    : 'bg-slate-400/20 text-slate-200'
                }`}
              >
                PUMP {simState.pumpOn ? 'ON' : 'OFF'}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-black/20 p-3">
                <div className="flex items-center gap-1.5 text-xs text-emerald-200">
                  <Droplets className="h-3.5 w-3.5 text-sky-300" />
                  Soil Moisture
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-white">
                  {simState.soilMoisture.toFixed(1)}%
                </div>
                <div className="mt-1 text-[11px] text-emerald-200/80">
                  Start &lt; {simState.startThreshold}% • Stop ≥ {simState.stopThreshold}%
                </div>
              </div>

              <div className="rounded-xl bg-black/20 p-3">
                <div className="flex items-center gap-1.5 text-xs text-emerald-200">
                  <Thermometer className="h-3.5 w-3.5 text-amber-300" />
                  DHT22 Climate
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-white">
                  {simState.temperature.toFixed(0)}°C
                </div>
                <div className="mt-1 text-[11px] text-emerald-200/80">
                  Air Humidity: {simState.humidity.toFixed(0)}%
                </div>
              </div>

              <div className="col-span-2 rounded-xl bg-black/20 p-3">
                <div className="flex items-center justify-between text-xs text-emerald-200">
                  <span>Water Tank Reservoir</span>
                  <span className="font-mono font-bold text-white">
                    {simState.tankLevel.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      simState.tankLevel <= 0
                        ? 'bg-red-500'
                        : simState.tankLevel < 25
                          ? 'bg-amber-400'
                          : 'bg-sky-400'
                    }`}
                    style={{ width: `${simState.tankLevel}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
