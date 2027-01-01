import React, { useMemo } from 'react';
import { CheckCircle2, Play } from 'lucide-react';
import { evaluateIrrigationControl } from '../utils/irrigationLogic';

export default function TestingSection({ onRunScenario, actions }) {
  const testCases = useMemo(() => {
    const t1 = evaluateIrrigationControl({
      soilMoisture: 20,
      tankLevel: 85,
      startThreshold: 35,
      stopThreshold: 45,
      mode: 'automatic',
      currentPumpOn: false,
      manualPumpRequest: false,
    });
    const t2 = evaluateIrrigationControl({
      soilMoisture: 65,
      tankLevel: 85,
      startThreshold: 35,
      stopThreshold: 45,
      mode: 'automatic',
      currentPumpOn: true,
      manualPumpRequest: false,
    });
    const t3 = evaluateIrrigationControl({
      soilMoisture: 20,
      tankLevel: 0,
      startThreshold: 35,
      stopThreshold: 45,
      mode: 'automatic',
      currentPumpOn: true,
      manualPumpRequest: true,
    });
    const t4 = evaluateIrrigationControl({
      soilMoisture: 50,
      tankLevel: 85,
      startThreshold: 35,
      stopThreshold: 45,
      mode: 'manual',
      currentPumpOn: false,
      manualPumpRequest: true,
    });
    const t5 = evaluateIrrigationControl({
      soilMoisture: 50,
      tankLevel: 85,
      startThreshold: 35,
      stopThreshold: 45,
      mode: 'manual',
      currentPumpOn: true,
      manualPumpRequest: false,
    });
    const t6 = evaluateIrrigationControl({
      soilMoisture: 45,
      tankLevel: 75,
      startThreshold: 35,
      stopThreshold: 45,
      mode: 'automatic',
      currentPumpOn: true,
      manualPumpRequest: false,
    });

    return [
      {
        id: 'Test 1',
        condition: 'Dry soil – 20% moisture, tank 85%',
        expected: 'Pump ON',
        actual: t1.pumpOn ? 'Pump ON' : 'Pump OFF',
        passed: t1.pumpOn === true,
        run: () => onRunScenario('dry_soil'),
      },
      {
        id: 'Test 2',
        condition: 'Wet soil – 65% moisture',
        expected: 'Pump OFF',
        actual: t2.pumpOn ? 'Pump ON' : 'Pump OFF',
        passed: t2.pumpOn === false,
        run: () => onRunScenario('wet_soil'),
      },
      {
        id: 'Test 3',
        condition: 'Empty tank – 0% water',
        expected: 'Pump OFF',
        actual: t3.pumpOn ? 'Pump ON' : 'Pump OFF',
        passed: t3.pumpOn === false && t3.tankEmptyWarning,
        run: () => onRunScenario('empty_tank'),
      },
      {
        id: 'Test 4',
        condition: 'Manual start – Tank available',
        expected: 'Pump ON',
        actual: t4.pumpOn ? 'Pump ON' : 'Pump OFF',
        passed: t4.pumpOn === true,
        run: () => {
          actions.setTankLevel(85);
          actions.startManualPump();
          document.getElementById('model-section')?.scrollIntoView({ behavior: 'smooth' });
        },
      },
      {
        id: 'Test 5',
        condition: 'Manual stop – User presses Stop',
        expected: 'Pump OFF',
        actual: t5.pumpOn ? 'Pump ON' : 'Pump OFF',
        passed: t5.pumpOn === false,
        run: () => {
          actions.stopManualPump();
          document.getElementById('model-section')?.scrollIntoView({ behavior: 'smooth' });
        },
      },
      {
        id: 'Test 6',
        condition: 'Stop threshold – Moisture reaches 45%',
        expected: 'Pump OFF',
        actual: t6.pumpOn ? 'Pump ON' : 'Pump OFF',
        passed: t6.pumpOn === false,
        run: () => {
          actions.setMode('automatic');
          actions.setTankLevel(75);
          actions.setSoilMoisture(45);
          document.getElementById('model-section')?.scrollIntoView({ behavior: 'smooth' });
        },
      },
    ];
  }, [onRunScenario, actions]);

  const advantages = [
    'Efficient water management',
    'Reduced unnecessary irrigation',
    'Automated irrigation control',
    'Continuous environmental monitoring',
    'Reduced manual intervention',
    'Tank-empty protection',
  ];

  const applications = [
    'Agricultural farms',
    'Greenhouses',
    'Gardens',
    'Small-scale precision farming',
  ];

  return (
    <section className="border-t border-slate-200 bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Verification &amp; Testing
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Testing &amp; Demonstration Matrix
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Live verification of control logic against all academic test conditions. Click &ldquo;Demo&rdquo;
            on any row to trigger that state in the 3D simulation.
          </p>
        </div>

        {/* Test Cases Table */}
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3.5">Test ID</th>
                <th className="px-4 py-3.5">Condition</th>
                <th className="px-4 py-3.5">Expected Result</th>
                <th className="px-4 py-3.5">Simulated Output</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {testCases.map((tc) => (
                <tr key={tc.id} className="hover:bg-emerald-50/30">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">
                    {tc.id}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-700 sm:text-sm">
                    {tc.condition}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                    {tc.expected}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-forest-900">
                    {tc.actual}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {tc.passed ? 'PASS' : 'FAIL'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={tc.run}
                      className="inline-flex items-center gap-1 rounded-lg bg-forest-900 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <Play className="h-3 w-3" /> Demo
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Advantages & Applications */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6">
            <h3 className="text-lg font-bold text-forest-950">Key Advantages</h3>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {advantages.map((adv) => (
                <li
                  key={adv}
                  className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 shadow-sm"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  {adv}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-6">
            <h3 className="text-lg font-bold text-slate-900">Applications</h3>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {applications.map((app) => (
                <li
                  key={app}
                  className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 shadow-sm"
                >
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-sky-500" />
                  {app}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
