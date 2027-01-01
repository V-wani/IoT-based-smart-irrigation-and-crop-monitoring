import React from 'react';
import { Html } from '@react-three/drei';

export default function ComponentLabel({
  position = [0, 1, 0],
  title,
  shortTitle,
  subtitle,
  labelMode = 'all', // 'all' | 'minimal' | 'hidden'
  isSelected = false,
  isHighlighted = false,
  statusColor = 'emerald',
  onSelect,
}) {
  if (labelMode === 'hidden') return null;

  const displayText = labelMode === 'minimal' ? shortTitle || title : title;
  const showSub = labelMode === 'all' && subtitle;

  const dotClass =
    statusColor === 'red'
      ? 'bg-red-500'
      : statusColor === 'amber'
        ? 'bg-amber-400'
        : statusColor === 'blue'
          ? 'bg-sky-400'
          : statusColor === 'slate'
            ? 'bg-slate-400'
            : 'bg-emerald-400';

  return (
    <Html position={position} center distanceFactor={11.5} zIndexRange={[10, 0]}>
      <div className="flex flex-col items-center pointer-events-auto">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect?.();
          }}
          className={`group flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-wide shadow-md backdrop-blur-md transition-all duration-150 ${
            isSelected || isHighlighted
              ? 'scale-105 border-amber-400 bg-forest-950/95 text-white ring-2 ring-amber-400/50'
              : 'border-white/30 bg-slate-900/85 text-slate-100 hover:border-emerald-400/70 hover:bg-slate-900'
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
          <span>{displayText}</span>
          {showSub && (
            <span className="border-l border-white/20 pl-1.5 font-mono text-[10px] tabular-nums text-emerald-300">
              {subtitle}
            </span>
          )}
        </button>
        {/* Thin connecting stem line */}
        <div
          className={`h-3.5 w-px ${
            isSelected || isHighlighted ? 'bg-amber-400' : 'bg-slate-700/60'
          }`}
        />
      </div>
    </Html>
  );
}
