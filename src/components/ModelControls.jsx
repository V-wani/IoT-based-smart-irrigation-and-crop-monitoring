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
  Presentation,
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
  presentationMode,
  onTogglePresentation,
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
    <div className="relative z-30 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white/95 px-3 py-2 shadow-sm backdrop-blur-md">
      {/* Camera view presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
          View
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
                  : 'bg-stone-100 text-stone-700 hover:bg-emerald-50 hover:text-forest-900'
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
          className="btn-tactile inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Zoom, Label Modes, Water Flow & Presentation Mode */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onZoomIn}
          title="Zoom In"
          className="btn-tactile inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-200"
        >
          <ZoomIn className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Zoom In</span>
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          title="Zoom Out"
          className="btn-tactile inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-200"
        >
          <ZoomOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Zoom Out</span>
        </button>

        <div className="mx-0.5 hidden h-5 w-px bg-stone-200 sm:block" />

        {/* 3-Mode Label Dropdown (Layer 4 z-30 ensures it renders above Canvas & Html labels) */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className={`btn-tactile inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
              labelMode !== 'hidden'
                ? 'bg-forest-800 text-white shadow-sm'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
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
            <div className="animate-popover absolute right-0 z-50 mt-1.5 w-52 origin-top-right rounded-xl border border-stone-200 bg-white p-1.5 shadow-xl">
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
                        : 'text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{m.label}</div>
                      <div className="text-[10px] text-stone-500">{m.desc}</div>
                    </div>
                    {selected && <Check className="h-3.5 w-3.5 text-emerald-700" />}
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
              ? 'bg-sky-700 text-white shadow-sm'
              : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
          }`}
        >
          <Droplets className="h-3.5 w-3.5" />
          {showWaterFlow ? 'Water Flow: On' : 'Water Flow: Off'}
        </button>

        <button
          type="button"
          onClick={onTogglePresentation}
          className={`btn-tactile inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
            presentationMode
              ? 'bg-amber-600 text-white shadow-sm hover:bg-amber-700'
              : 'bg-stone-900 text-white hover:bg-stone-800'
          }`}
        >
          <Presentation className="h-3.5 w-3.5" />
          <span>{presentationMode ? 'Exit Presentation' : 'Presentation Mode'}</span>
        </button>

        {!presentationMode && (
          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            className="btn-tactile inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}
