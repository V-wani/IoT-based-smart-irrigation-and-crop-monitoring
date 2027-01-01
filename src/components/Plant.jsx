import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export default function Plant({ position, scale = 1, phase = 0, paused = false, soilMoisture = 25, onSelect }) {
  const groupRef = useRef();

  useFrame(({ clock }) => {
    if (!groupRef.current || paused) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.z = Math.sin(t * 1.6 + phase) * 0.045;
    groupRef.current.rotation.x = Math.cos(t * 1.2 + phase) * 0.025;
  });

  // Healthy vibrant green; slightly warmer olive if extremely dry
  const leafColor = soilMoisture < 15 ? '#65a30d' : '#16a34a';
  const upperLeafColor = soilMoisture < 15 ? '#84cc16' : '#22c55e';

  return (
    <group
      ref={groupRef}
      position={position}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.('crops');
      }}
    >
      {/* Main stem */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.036, 0.44, 8]} />
        <meshStandardMaterial color="#15803d" roughness={0.7} />
      </mesh>

      {/* Lower leaves */}
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
        <group key={`low-${i}`} position={[0, 0.18, 0]} rotation={[0, angle + phase, 0]}>
          <mesh position={[0.11, 0.03, 0]} rotation={[0, 0, -0.45]} castShadow>
            <boxGeometry args={[0.22, 0.025, 0.095]} />
            <meshStandardMaterial color={leafColor} roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Upper leaves */}
      {[0.5, 0.5 + (Math.PI * 2) / 3, 0.5 + (Math.PI * 4) / 3].map((angle, i) => (
        <group key={`up-${i}`} position={[0, 0.34, 0]} rotation={[0, angle + phase, 0]}>
          <mesh position={[0.09, 0.04, 0]} rotation={[0, 0, -0.32]} castShadow>
            <boxGeometry args={[0.18, 0.022, 0.08]} />
            <meshStandardMaterial color={upperLeafColor} roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Top shoot / bud */}
      <mesh position={[0, 0.46, 0]} castShadow>
        <coneGeometry args={[0.045, 0.1, 6]} />
        <meshStandardMaterial color="#4ade80" roughness={0.5} />
      </mesh>
    </group>
  );
}
