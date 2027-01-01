import React from 'react';

export default function ModeToggle({ mode, onChange }) {
  const isManual = mode === 'manual';

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => onChange('automatic')}
        className={`text-xs font-bold transition-colors ${
          !isManual ? 'text-forest-900' : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        Automatic
      </button>

      <button
        type="button"
        role="switch"
        aria-checked={isManual}
        aria-label="Toggle Automatic or Manual Irrigation Mode"
        onClick={() => onChange(isManual ? 'automatic' : 'manual')}
        className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
          isManual ? 'bg-amber-500' : 'bg-forest-900'
        }`}
        style={{ width: '52px' }}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow-md ${
            isManual ? 'toggle-knob-right' : 'toggle-knob-left'
          }`}
        />
      </button>

      <button
        type="button"
        onClick={() => onChange('manual')}
        className={`text-xs font-bold transition-colors ${
          isManual ? 'text-amber-700' : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        Manual
      </button>
    </div>
  );
}
