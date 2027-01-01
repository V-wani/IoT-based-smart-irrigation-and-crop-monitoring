import React from 'react';
import { ArrowDown, ArrowRight, Cpu, Database, Droplets, Gauge, Monitor, Sprout, Thermometer, Zap } from 'lucide-react';

export default function SystemArchitecture() {
  const components = [
    {
      name: 'Soil Moisture Sensor',
      desc: 'Measures volumetric water content in the crop root zone and sends analog/digital readings to the ESP32.',
      icon: Sprout,
      color: 'text-emerald-700 bg-emerald-100',
    },
    {
      name: 'DHT22 Sensor',
      desc: 'Monitors ambient air temperature (°C) and relative humidity (%) for crop microclimate tracking.',
      icon: Thermometer,
      color: 'text-amber-700 bg-amber-100',
    },
    {
      name: 'ESP32 Controller',
      desc: 'Evaluates hysteresis start/stop thresholds, enforces tank-empty protection, and streams telemetry.',
      icon: Cpu,
      color: 'text-forest-900 bg-emerald-100',
    },
    {
      name: '5V Relay Module',
      desc: 'Acts as an electrically isolated switch controlled by ESP32 GPIO to safely power the water pump.',
      icon: Zap,
      color: 'text-amber-700 bg-amber-100',
    },
    {
      name: 'Water Tank & Pump',
      desc: 'Stores irrigation water and pressurizes it into the manifold when energized by the relay.',
      icon: Gauge,
      color: 'text-sky-700 bg-sky-100',
    },
    {
      name: 'Drip Irrigation & Dashboard',
      desc: 'Delivers water directly to plant roots while the web dashboard visualizes live sensor trends.',
      icon: Droplets,
      color: 'text-sky-700 bg-sky-100',
    },
  ];

  return (
    <section id="architecture" className="border-t border-slate-200 bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            System Architecture
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Functional Block Diagram &amp; Signal Flow
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Data acquisition, embedded hysteresis decision-making, and water actuation pathways in AquaGrow.
          </p>
        </div>

        {/* Functional Block Diagram */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap gap-4 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-amber-700">
              <span className="h-2.5 w-6 rounded-full bg-amber-500" /> Data &amp; Control Signal Flow
            </span>
            <span className="inline-flex items-center gap-1.5 text-sky-700">
              <span className="h-2.5 w-6 rounded-full bg-sky-500" /> Water Distribution Flow
            </span>
          </div>

          {/* Primary Data + Actuation Chain */}
          <div className="flex flex-col items-center gap-3 lg:flex-row lg:justify-between">
            {/* Sensors Column */}
            <div className="flex w-full flex-col gap-3 lg:w-52">
              <div className="rounded-xl border border-amber-300 bg-white p-3.5 text-center shadow-sm">
                <div className="text-xs font-bold text-slate-900">Soil Moisture Sensor</div>
                <div className="mt-0.5 text-[11px] text-slate-500">Root-Zone Feedback</div>
              </div>
              <div className="rounded-xl border border-amber-300 bg-white p-3.5 text-center shadow-sm">
                <div className="text-xs font-bold text-slate-900">DHT22 Sensor</div>
                <div className="mt-0.5 text-[11px] text-slate-500">Temp &amp; Humidity</div>
              </div>
            </div>

            <ArrowRight className="hidden h-5 w-5 shrink-0 text-amber-500 lg:block" />
            <ArrowDown className="h-5 w-5 shrink-0 text-amber-500 lg:hidden" />

            {/* ESP32 + Dashboard */}
            <div className="flex w-full flex-col items-center gap-3 lg:w-56">
              <div className="w-full rounded-xl border-2 border-forest-800 bg-forest-950 p-4 text-center text-white shadow-md">
                <div className="text-xs font-bold uppercase tracking-wide text-emerald-300">
                  Microcontroller
                </div>
                <div className="mt-0.5 text-sm font-extrabold">ESP32 Controller</div>
                <div className="mt-1 text-[11px] text-emerald-100/80">
                  Hysteresis + Safety Logic
                </div>
              </div>
              <ArrowDown className="h-4 w-4 text-emerald-600" />
              <div className="w-full rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-center">
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-forest-900">
                  <Monitor className="h-3.5 w-3.5" /> IoT Monitoring Dashboard
                </div>
              </div>
            </div>

            <ArrowRight className="hidden h-5 w-5 shrink-0 text-amber-500 lg:block" />
            <ArrowDown className="h-5 w-5 shrink-0 text-amber-500 lg:hidden" />

            {/* Relay */}
            <div className="w-full rounded-xl border border-amber-300 bg-white p-4 text-center shadow-sm lg:w-44">
              <div className="text-xs font-bold text-slate-900">Relay Module</div>
              <div className="mt-1 text-[11px] text-slate-500">5V Opto-Isolated Switch</div>
            </div>

            <ArrowRight className="hidden h-5 w-5 shrink-0 text-amber-500 lg:block" />
            <ArrowDown className="h-5 w-5 shrink-0 text-amber-500 lg:hidden" />

            {/* Water Tank + Water Pump */}
            <div className="flex w-full flex-col items-center gap-3 lg:w-48">
              <div className="w-full rounded-xl border border-sky-300 bg-sky-50 p-3 text-center">
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-sky-900">
                  <Database className="h-3.5 w-3.5" /> Water Tank
                </div>
                <div className="text-[11px] text-sky-700">Reservoir Supply</div>
              </div>
              <ArrowDown className="h-4 w-4 text-sky-500" />
              <div className="w-full rounded-xl border border-sky-400 bg-white p-3.5 text-center shadow-sm">
                <div className="text-xs font-bold text-slate-900">Water Pump</div>
                <div className="mt-0.5 text-[11px] text-slate-500">DC Actuator</div>
              </div>
            </div>

            <ArrowRight className="hidden h-5 w-5 shrink-0 text-sky-500 lg:block" />
            <ArrowDown className="h-5 w-5 shrink-0 text-sky-500 lg:hidden" />

            {/* Drip Irrigation System */}
            <div className="w-full rounded-xl border border-sky-400 bg-sky-600 p-4 text-center text-white shadow-md lg:w-48">
              <div className="text-xs font-bold">Drip Irrigation System</div>
              <div className="mt-1 text-[11px] text-sky-100">4 Crop Rows &amp; Emitters</div>
            </div>
          </div>
        </div>

        {/* Component Explanations */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {components.map((comp) => {
            const Icon = comp.icon;
            return (
              <div
                key={comp.name}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300"
              >
                <div className={`inline-flex rounded-xl p-2.5 ${comp.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900">{comp.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{comp.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
