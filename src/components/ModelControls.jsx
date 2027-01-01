import React, { useEffect, useRef, useState } from 'react';
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Tag,
  Droplets,
  Maximize2,
  Minimize2,
  Box,
  ArrowUp,
  ArrowRight,
  Compass,
  ChevronDown,
  Check,
} from 'lucide-react';

const LABEL_MODES = [
  { id: 'all', label: 'All Labels', desc: 'Full names & live values' },
  { id: 'minimal', label: 'Minimal Labels', desc: 'Short component tags' },
  { id: 'hidden', label: 'Hidden Labels', desc: 'Clean 3D view' },
];

export default function ModelControls({
  onCameraPreset,
  onZoomIn,
  onZoomOut,
  labelMode,
  onChangeLabelMode,
  showWaterFlow,
  onToggleWaterFlow,
  isFullscreen,
  onToggleFullscreen,
  activeView,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const presets = [
    { id: 'isometric', label: 'Isometric', icon: Compass },
    { id: 'top', label: 'Top', icon: ArrowUp },
    { id: 'front', label: 'Front', icon: Box },
    { id: 'side', label: 'Side', icon: ArrowRight },
  ];

  const currentLabelObj = LABEL_MODES.find((m) => m.id === labelMode) || LABEL_MODES[0];

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 shadow-sm backdrop-blur-md">
      {/* Camera view presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
          View:
        </span>
        {presets.map((preset) => {
          const Icon = preset.icon;
          const active = activeView === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onCameraPreset(preset.id)}
              className={`btn-tactile inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                active
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-forest-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {preset.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onCameraPreset('isometric')}
          title="Reset Camera"
          className="btn-tactile inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Zoom & Visibility Toggles */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onZoomIn}
          title="Zoom In"
          className="btn-tactile inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
        >
          <ZoomIn className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Zoom In</span>
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          title="Zoom Out"
          className="btn-tactile inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
        >
          <ZoomOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Zoom Out</span>
        </button>

        <div className="mx-0.5 hidden h-5 w-px bg-slate-200 sm:block" />

        {/* 3-Mode Label Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className={`btn-tactile inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
              labelMode !== 'hidden'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            <span>{currentLabelObj.label}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-150 ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {menuOpen && (
            <div className="animate-popover absolute right-0 z-30 mt-1.5 w-52 origin-top-right rounded-xl border border-slate-200 bg-white/95 p-1.5 shadow-xl backdrop-blur-md">
              {LABEL_MODES.map((m) => {
                const selected = m.id === labelMode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onChangeLabelMode(m.id);
                      setMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition ${
                      selected
                        ? 'bg-emerald-50 text-forest-900'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{m.label}</div>
                      <div className="text-[10px] text-slate-500">{m.desc}</div>
                    </div>
                    {selected && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleWaterFlow}
          className={`btn-tactile inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
            showWaterFlow
              ? 'bg-sky-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Droplets className="h-3.5 w-3.5" />
          {showWaterFlow ? 'Water Flow: On' : 'Water Flow: Off'}
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          className="btn-tactile inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          <span className="hidden md:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
        </button>
      </div>
    </div>
  );
}
