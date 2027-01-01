import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const ROW_Z_POSITIONS = [-1.5, -0.5, 0.5, 1.5];

export default function FarmBase({
  soilMoisture,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
}) {
  const soilMatRef = useRef();
  const bedMatRefs = useRef([]);

  const targetColors = useMemo(() => {
    const t = Math.min(1, Math.max(0, soilMoisture / 100));
    const drySoil = new THREE.Color('#a6754b');
    const wetSoil = new THREE.Color('#38200f');
    const dryBed = new THREE.Color('#8c5d37');
    const wetBed = new THREE.Color('#2a1609');
    return {
      soil: drySoil.lerp(wetSoil, t),
      bed: dryBed.lerp(wetBed, t),
    };
  }, [soilMoisture]);

  // Smooth gradual soil color interpolation
  useFrame((_, delta) => {
    const alpha = Math.min(1, delta * 3.5);
    if (soilMatRef.current) {
      soilMatRef.current.color.lerp(targetColors.soil, alpha);
    }
    bedMatRefs.current.forEach((mat) => {
      if (mat) mat.color.lerp(targetColors.bed, alpha);
    });
  });

  const isSelected = selectedId === 'farm_land';
  const isHovered = hoveredId === 'farm_land';

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onSelect('farm_land');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.('farm_land');
      }}
      onPointerOut={() => onHover?.(null)}
    >
      {/* Main elevated farm wooden/composite frame */}
      <mesh position={[-1.2, 0.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[6.4, 0.4, 5.2]} />
        <meshStandardMaterial
          color={isSelected ? '#5c4028' : '#4a321f'}
          emissive={isHovered ? '#14532d' : '#000000'}
          emissiveIntensity={isHovered ? 0.15 : 0}
          roughness={0.85}
          metalness={0.05}
        />
      </mesh>

      {/* Clean outer trim border */}
      <mesh position={[-1.2, 0.04, 0]} receiveShadow>
        <boxGeometry args={[6.6, 0.08, 5.4]} />
        <meshStandardMaterial color="#2f2419" roughness={0.9} />
      </mesh>

      {/* Main soil bed surface */}
      <mesh position={[-1.2, 0.41, 0]} receiveShadow>
        <boxGeometry args={[6.0, 0.08, 4.8]} />
        <meshStandardMaterial
          ref={soilMatRef}
          color="#8c5d37"
          roughness={0.95}
          metalness={0.02}
        />
      </mesh>

      {/* 4 parallel raised crop beds */}
      {ROW_Z_POSITIONS.map((z, idx) => (
        <mesh key={idx} position={[-1.2, 0.48, z]} receiveShadow castShadow>
          <boxGeometry args={[5.4, 0.12, 0.66]} />
          <meshStandardMaterial
            ref={(el) => {
              bedMatRefs.current[idx] = el;
            }}
            color="#6f4726"
            roughness={0.96}
          />
        </mesh>
      ))}

      {/* Electronic control area platform beside the farm */}
      <mesh position={[3.6, 0.18, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.0, 0.36, 5.2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.65} metalness={0.15} />
      </mesh>

      {/* Dark engineering deck top plate */}
      <mesh position={[3.6, 0.37, 0]} receiveShadow>
        <boxGeometry args={[2.8, 0.03, 5.0]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.25} />
      </mesh>

      {/* Ground shadow plane */}
      <mesh position={[1.0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 18]} />
        <meshStandardMaterial color="#e5ece6" roughness={0.95} />
      </mesh>
    </group>
  );
}
