import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import ComponentLabel from './ComponentLabel';

export default function ESP32Board({
  paused,
  labelMode,
  selectedId,
  hoveredId,
  highlightedId,
  onSelect,
  onHover,
}) {
  const ledRef = useRef();
  const isHighlighted =
    selectedId === 'esp32' || hoveredId === 'esp32' || highlightedId === 'esp32';

  useFrame(({ clock }) => {
    if (!ledRef.current || paused) return;
    const pulse = (Math.sin(clock.getElapsedTime() * 4) + 1) * 0.5;
    ledRef.current.material.emissiveIntensity = 0.4 + pulse * 1.4;
  });

  return (
    <group
      position={[2.95, 0.39, 1.45]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('esp32');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.('esp32');
      }}
      onPointerOut={() => onHover?.(null)}
    >
      <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.04, 0.52]} />
        <meshStandardMaterial
          color="#0f3d24"
          emissive={isHighlighted ? '#f59e0b' : '#000000'}
          emissiveIntensity={isHighlighted ? 0.38 : 0}
          roughness={0.45}
          metalness={0.15}
        />
      </mesh>

      <mesh position={[-0.18, 0.075, 0]} castShadow>
        <boxGeometry args={[0.38, 0.06, 0.32]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.85} />
      </mesh>

      <mesh position={[0.42, 0.065, 0]} castShadow>
        <boxGeometry args={[0.12, 0.05, 0.16]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.8} />
      </mesh>

      <mesh position={[0.16, 0.058, 0.06]}>
        <boxGeometry args={[0.11, 0.025, 0.11]} />
        <meshStandardMaterial color="#111827" roughness={0.4} />
      </mesh>

      {[-0.32, -0.22, -0.12, -0.02, 0.08, 0.18, 0.28].map((px, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[px, 0.06, -0.21]}>
            <boxGeometry args={[0.025, 0.05, 0.025]} />
            <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[px, 0.06, 0.21]}>
            <boxGeometry args={[0.025, 0.05, 0.025]} />
            <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.2} />
          </mesh>
        </React.Fragment>
      ))}

      <mesh ref={ledRef} position={[0.28, 0.06, -0.12]}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.2} />
      </mesh>

      <ComponentLabel
        position={[2.95 - 2.95, 0.62, 0]}
        title="ESP32"
        shortTitle="ESP32"
        subtitle="Controller"
        labelMode={labelMode}
        isSelected={selectedId === 'esp32'}
        isHighlighted={isHighlighted}
        statusColor="emerald"
        onSelect={() => onSelect('esp32')}
      />
    </group>
  );
}
