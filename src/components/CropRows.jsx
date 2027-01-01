import React from 'react';
import Plant from './Plant';
import ComponentLabel from './ComponentLabel';

const ROW_Z = [-1.5, -0.5, 0.5, 1.5];
const PLANT_X = [-3.2, -2.4, -1.6, -0.8, 0.0, 0.8];

export default function CropRows({
  paused,
  soilMoisture,
  labelMode,
  selectedId,
  hoveredId,
  highlightedId,
  onSelect,
  onHover,
}) {
  const isHighlighted =
    selectedId === 'crops' || hoveredId === 'crops' || highlightedId === 'crops';

  return (
    <group
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.('crops');
      }}
      onPointerOut={() => onHover?.(null)}
    >
      {ROW_Z.map((z, rIdx) =>
        PLANT_X.map((x, cIdx) => (
          <Plant
            key={`${rIdx}-${cIdx}`}
            position={[x, 0.53, z]}
            scale={0.9 + ((rIdx + cIdx) % 3) * 0.08}
            phase={rIdx * 1.1 + cIdx * 0.7}
            paused={paused}
            soilMoisture={soilMoisture}
            onSelect={onSelect}
          />
        ))
      )}

      <ComponentLabel
        position={[-2.5, 1.55, -1.65]}
        title="CROP ROWS"
        shortTitle="CROP ROWS"
        subtitle="4 Beds"
        labelMode={labelMode}
        isSelected={selectedId === 'crops'}
        isHighlighted={isHighlighted}
        statusColor="emerald"
        onSelect={() => onSelect('crops')}
      />
    </group>
  );
}
