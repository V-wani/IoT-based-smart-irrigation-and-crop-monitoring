import React from 'react';
import { ArrowDown, Play } from 'lucide-react';

export default function Hero({ simState, onStartSimulation }) {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-stone-200 bg-[#faf8f4] text-stone-900"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
        <div className="lg:col-span-7">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-forest-800">
            Digital IoT Engineering Prototype • No Physical Hardware
          </p>

          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
            AquaGrow – Smart Irrigation, Smarter Agriculture
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
            An intelligent IoT-based irrigation and crop monitoring system designed to optimise
            water usage through sensor-driven automation.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#model-section"
              className="btn-tactile inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-stone-900 shadow-sm hover:bg-stone-50"
            >
              <ArrowDown className="h-4 w-4 text-forest-800" />
              Explore 3D Model
            </a>
            <button
              type="button"
              onClick={onStartSimulation}
              className="btn-tactile inline-flex items-center gap-2 rounded-xl bg-forest-900 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-800"
            >
              <Play className="h-4 w-4 fill-current" />
              RUN COMPLETE DEMONSTRATION
            </button>
          </div>
        </div>

        {/* Clean Architectural Telemetry Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  Live Digital Twin
                </p>
                <p className="text-sm font-bold text-stone-900">System Telemetry Snapshot</p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  simState.pumpOn
                    ? 'bg-emerald-50 text-forest-900 border border-emerald-200'
                    : 'bg-stone-100 text-stone-600'
                }`}
              >
                PUMP {simState.pumpOn ? 'ON' : 'OFF'}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-stone-100 bg-[#faf8f4] p-3.5">
                <div className="text-xs font-medium text-stone-500">Soil Moisture</div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-stone-900">
                  {simState.soilMoisture.toFixed(1)}%
                </div>
                <div className="mt-1 text-[11px] text-stone-500">
                  Start &lt; {simState.startThreshold}% • Stop ≥ {simState.stopThreshold}%
                </div>
              </div>

              <div className="rounded-xl border border-stone-100 bg-[#faf8f4] p-3.5">
                <div className="text-xs font-medium text-stone-500">DHT22 Climate</div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-stone-900">
                  {simState.temperature.toFixed(0)}°C
                </div>
                <div className="mt-1 text-[11px] text-stone-500">
                  Air Humidity: {simState.humidity.toFixed(0)}%
                </div>
              </div>

              <div className="col-span-2 rounded-xl border border-stone-100 bg-[#faf8f4] p-3.5">
                <div className="flex items-center justify-between text-xs text-stone-600">
                  <span className="font-medium">Simulated Tank Availability</span>
                  <span className="font-mono font-bold tabular-nums text-stone-900">
                    {simState.tankLevel.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-200">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      simState.tankLevel <= 0
                        ? 'bg-red-500'
                        : simState.tankLevel < 25
                          ? 'bg-amber-500'
                          : 'bg-sky-600'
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
