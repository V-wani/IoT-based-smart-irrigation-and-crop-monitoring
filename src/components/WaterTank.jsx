import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import ComponentLabel from './ComponentLabel';

export default function WaterTank({
  tankLevel,
  pumpOn,
  paused,
  labelMode,
  selectedId,
  hoveredId,
  highlightedId,
  onSelect,
  onHover,
}) {
  const rippleRef = useRef();
  const levelRatio = Math.max(0, Math.min(1, tankLevel / 100));
  const maxWaterHeight = 1.72;
  const waterHeight = Math.max(0.02, maxWaterHeight * levelRatio);
  const isEmpty = tankLevel <= 0;
  const isHighlighted =
    selectedId === 'water_tank' ||
    hoveredId === 'water_tank' ||
    highlightedId === 'water_tank';

  useFrame(({ clock }) => {
    if (!rippleRef.current || !pumpOn || paused || isEmpty) return;
    const t = clock.getElapsedTime();
    const s = 0.85 + Math.sin(t * 5) * 0.08;
    rippleRef.current.scale.set(s, 1, s);
  });

  return (
    <group
      position={[3.8, 0.38, -1.45]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('water_tank');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.('water_tank');
      }}
      onPointerOut={() => onHover?.(null)}
    >
      {/* Tank mounting base */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.88, 0.92, 0.1, 32]} />
        <meshStandardMaterial
          color="#334155"
          emissive={isHighlighted ? '#0284c7' : '#000000'}
          emissiveIntensity={isHighlighted ? 0.3 : 0}
          roughness={0.6}
          metalness={0.3}
        />
      </mesh>

      {/* Outer semi-transparent tank shell */}
      <mesh position={[0, 1.0, 0]} castShadow>
        <cylinderGeometry args={[0.82, 0.82, 1.85, 32, 1, true]} />
        <meshPhysicalMaterial
          color={isEmpty ? '#fca5a5' : isHighlighted ? '#7dd3fc' : '#bae6fd'}
          transparent
          opacity={0.34}
          roughness={0.15}
          metalness={0.05}
          depthWrite={false}
        />
      </mesh>

      {/* Top rim & lid */}
      <mesh position={[0, 1.94, 0]} castShadow>
        <cylinderGeometry args={[0.85, 0.85, 0.08, 32]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, 2.01, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.28, 0.08, 16]} />
        <meshStandardMaterial color="#0284c7" roughness={0.4} />
      </mesh>

      {/* Inner water column */}
      {tankLevel > 0 && (
        <group>
          <mesh position={[0, 0.1 + waterHeight / 2, 0]}>
            <cylinderGeometry args={[0.76, 0.76, waterHeight, 32]} />
            <meshStandardMaterial
              color="#0ea5e9"
              transparent
              opacity={0.78}
              roughness={0.15}
              metalness={0.1}
            />
          </mesh>
          <mesh
            ref={rippleRef}
            position={[0, 0.1 + waterHeight + 0.01, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.25, 0.7, 24]} />
            <meshBasicMaterial color="#7dd3fc" transparent opacity={pumpOn ? 0.7 : 0.35} />
          </mesh>
        </group>
      )}

      {/* Level indicator ticks on front */}
      {[0.45, 0.9, 1.35, 1.75].map((y, idx) => (
        <mesh key={idx} position={[0, y, 0.83]}>
          <boxGeometry args={[0.16, 0.02, 0.02]} />
          <meshBasicMaterial color={isEmpty ? '#ef4444' : '#e0f2fe'} />
        </mesh>
      ))}

      <ComponentLabel
        position={[0, 2.55, 0]}
        title="WATER TANK"
        shortTitle="WATER TANK"
        subtitle={`${Math.round(tankLevel)}% available`}
        labelMode={labelMode}
        isSelected={selectedId === 'water_tank'}
        isHighlighted={isHighlighted}
        statusColor={isEmpty ? 'red' : 'blue'}
        onSelect={() => onSelect('water_tank')}
      />
    </group>
  );
}
