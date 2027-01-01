import React from 'react';
import ComponentLabel from './ComponentLabel';

export default function DHT22Sensor({
  temperature,
  humidity,
  labelMode,
  selectedId,
  hoveredId,
  highlightedId,
  onSelect,
  onHover,
}) {
  const isHighlighted =
    selectedId === 'dht22' || hoveredId === 'dht22' || highlightedId === 'dht22';

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onSelect('dht22');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.('dht22');
      }}
      onPointerOut={() => onHover?.(null)}
    >
      <group position={[4.55, 0.39, 0.7]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <boxGeometry args={[0.32, 0.03, 0.24]} />
          <meshStandardMaterial color="#0f3d24" roughness={0.5} />
        </mesh>

        <mesh position={[0, 0.19, 0]} castShadow>
          <boxGeometry args={[0.24, 0.3, 0.12]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive={isHighlighted ? '#10b981' : '#000000'}
            emissiveIntensity={isHighlighted ? 0.35 : 0}
            roughness={0.4}
          />
        </mesh>

        <mesh position={[0, 0.21, 0.062]}>
          <boxGeometry args={[0.16, 0.18, 0.01]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
        </mesh>
      </group>

      {/* Amber signal wire to ESP32 */}
      <mesh position={[3.95, 0.4, 0.7]}>
        <boxGeometry args={[1.0, 0.018, 0.018]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} />
      </mesh>
      <mesh position={[3.45, 0.4, 1.07]}>
        <boxGeometry args={[0.018, 0.018, 0.75]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} />
      </mesh>

      <ComponentLabel
        position={[4.75, 1.48, 0.65]}
        title="DHT22"
        shortTitle="DHT22"
        subtitle={`${Math.round(temperature)}°C / ${Math.round(humidity)}% humidity`}
        labelMode={labelMode}
        isSelected={selectedId === 'dht22'}
        isHighlighted={isHighlighted}
        statusColor="emerald"
        onSelect={() => onSelect('dht22')}
      />
    </group>
  );
}
