import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import ComponentLabel from './ComponentLabel';

export default function WaterPump({
  pumpOn,
  tankEmptyWarning,
  paused,
  labelMode,
  selectedId,
  hoveredId,
  highlightedId,
  onSelect,
  onHover,
}) {
  const rotorRef = useRef();

  useFrame((_, delta) => {
    if (!rotorRef.current || !pumpOn || paused) return;
    rotorRef.current.rotation.x += delta * 14;
  });

  const ledColor = tankEmptyWarning ? '#ef4444' : pumpOn ? '#22c55e' : '#64748b';
  const statusColor = tankEmptyWarning ? 'red' : pumpOn ? 'emerald' : 'slate';
  const isHighlighted =
    selectedId === 'water_pump' ||
    hoveredId === 'water_pump' ||
    highlightedId === 'water_pump';

  return (
    <group
      position={[3.8, 0.38, -0.05]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('water_pump');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.('water_pump');
      }}
      onPointerOut={() => onHover?.(null)}
    >
      {/* Pump mounting bracket */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.85, 0.08, 0.65]} />
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </mesh>

      {/* Main motor cylindrical body */}
      <mesh position={[0.1, 0.3, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.56, 20]} />
        <meshStandardMaterial
          color="#1e293b"
          emissive={isHighlighted ? '#22c55e' : '#000000'}
          emissiveIntensity={isHighlighted ? 0.28 : 0}
          roughness={0.4}
          metalness={0.6}
        />
      </mesh>

      {/* Pump impeller housing */}
      <mesh position={[-0.24, 0.3, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.28, 0.26, 0.18, 20]} />
        <meshStandardMaterial
          color="#0284c7"
          emissive={isHighlighted ? '#38bdf8' : '#000000'}
          emissiveIntensity={isHighlighted ? 0.3 : 0}
          roughness={0.35}
          metalness={0.45}
        />
      </mesh>

      {/* Rotating shaft indicator at rear */}
      <mesh ref={rotorRef} position={[0.41, 0.3, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.08, 0.05, 0.22]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Top status LED */}
      <mesh position={[0.1, 0.57, 0]}>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshStandardMaterial
          color={ledColor}
          emissive={ledColor}
          emissiveIntensity={pumpOn || tankEmptyWarning ? 1.5 : 0.2}
        />
      </mesh>

      <ComponentLabel
        position={[-0.15, 1.25, 0]}
        title="WATER PUMP"
        shortTitle="WATER PUMP"
        subtitle={tankEmptyWarning ? 'FAULT' : pumpOn ? 'ON' : 'OFF'}
        labelMode={labelMode}
        isSelected={selectedId === 'water_pump'}
        isHighlighted={isHighlighted}
        statusColor={statusColor}
        onSelect={() => onSelect('water_pump')}
      />
    </group>
  );
}
