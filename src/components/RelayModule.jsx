import React from 'react';
import ComponentLabel from './ComponentLabel';

export default function RelayModule({
  relayOn,
  tankEmptyWarning,
  labelMode,
  selectedId,
  hoveredId,
  highlightedId,
  onSelect,
  onHover,
}) {
  const ledColor = tankEmptyWarning ? '#ef4444' : relayOn ? '#22c55e' : '#64748b';
  const statusColor = tankEmptyWarning ? 'red' : relayOn ? 'emerald' : 'slate';
  const isHighlighted =
    selectedId === 'relay' || hoveredId === 'relay' || highlightedId === 'relay';

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onSelect('relay');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.('relay');
      }}
      onPointerOut={() => onHover?.(null)}
    >
      <group position={[4.05, 0.39, 1.45]}>
        <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.04, 0.46]} />
          <meshStandardMaterial
            color="#0f3d24"
            emissive={isHighlighted ? '#f59e0b' : '#000000'}
            emissiveIntensity={isHighlighted ? 0.38 : 0}
            roughness={0.45}
            metalness={0.15}
          />
        </mesh>

        <mesh position={[-0.06, 0.14, 0]} castShadow>
          <boxGeometry args={[0.28, 0.2, 0.24]} />
          <meshStandardMaterial color="#0284c7" roughness={0.35} />
        </mesh>

        <mesh position={[0.22, 0.09, 0]} castShadow>
          <boxGeometry args={[0.12, 0.11, 0.3]} />
          <meshStandardMaterial color="#16a34a" roughness={0.5} />
        </mesh>

        <mesh position={[-0.24, 0.06, 0.08]}>
          <boxGeometry args={[0.08, 0.03, 0.08]} />
          <meshStandardMaterial color="#111827" roughness={0.4} />
        </mesh>

        <mesh position={[-0.24, 0.065, -0.12]}>
          <sphereGeometry args={[0.024, 10, 10]} />
          <meshStandardMaterial
            color={ledColor}
            emissive={ledColor}
            emissiveIntensity={relayOn || tankEmptyWarning ? 1.5 : 0.2}
          />
        </mesh>
      </group>

      {/* Amber control line: ESP32 -> Relay */}
      <mesh position={[3.57, 0.41, 1.45]}>
        <boxGeometry args={[0.34, 0.02, 0.02]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.35} />
      </mesh>

      {/* Amber power/control line: Relay -> Water Pump */}
      <mesh position={[4.05, 0.41, 0.7]}>
        <boxGeometry args={[0.02, 0.02, 1.5]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.35} />
      </mesh>

      <ComponentLabel
        position={[4.15, 0.75, 1.45]}
        title="RELAY"
        shortTitle="RELAY"
        subtitle={tankEmptyWarning ? 'LOCKED' : relayOn ? 'ON' : 'OFF'}
        labelMode={labelMode}
        isSelected={selectedId === 'relay'}
        isHighlighted={isHighlighted}
        statusColor={statusColor}
        onSelect={() => onSelect('relay')}
      />
    </group>
  );
}
