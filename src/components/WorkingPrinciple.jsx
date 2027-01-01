import React from 'react';
import { ShieldAlert, SlidersHorizontal } from 'lucide-react';

const STEPS = [
  'The soil moisture sensor monitors volumetric water content in the crop root zone.',
  'The DHT22 sensor measures ambient air temperature (°C) and relative humidity (%).',
  'The ESP32 controller receives and processes the live sensor readings.',
  'The controller compares soil moisture against the configured Start (35%) and Stop (45%) thresholds.',
  'The relay module activates the water pump when soil moisture drops below 35% and water is available.',
  'Water moves from the storage tank through the main supply and drip irrigation lines.',
  'Root-zone soil moisture gradually increases while tank water level decreases.',
  'The pump automatically switches OFF once soil moisture reaches or exceeds the 45% stop threshold.',
  'The live monitoring dashboard displays updated sensor readings, charts, and pump/relay status.',
];

export default function WorkingPrinciple() {
  return (
    <section id="working-principle" className="border-t border-slate-200 bg-[#f6f8f6] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Working Principle
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Step-by-Step Closed-Loop Irrigation Control
          </h2>
        </div>

        {/* 9-Step Grid */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((text, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-900 font-mono text-xs font-bold text-white">
                {idx + 1}
              </div>
              <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">{text}</p>
            </div>
          ))}
        </div>

        {/* Hysteresis & Tank-Empty Safety Cards */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-emerald-100 p-2 text-forest-900">
                <SlidersHorizontal className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Dual-Threshold Hysteresis Mechanism
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Instead of switching around a single moisture value (which causes rapid relay
              chattering), AquaGrow uses a <strong>10% hysteresis deadband</strong>: irrigation
              starts when moisture falls below <strong>35%</strong> and continues until moisture
              reaches <strong>45%</strong>. Between 35% and 45%, the pump maintains its current
              state, extending relay and motor lifespan.
            </p>
          </div>

          <div className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-red-100 p-2 text-red-700">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Tank-Empty Safety Interlock
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              If the water tank level reaches <strong>0%</strong>, the controller immediately
              de-energizes the relay and halts the pump in <strong>both Automatic and Manual modes</strong>,
              preventing dry-run overheating and displaying a critical warning until the tank is
              refilled.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
