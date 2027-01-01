import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import ComponentLabel from './ComponentLabel';

const ROW_Z = [-1.5, -0.5, 0.5, 1.5];
const EMITTER_X = [-3.2, -2.4, -1.6, -0.8, 0.0, 0.8];

export default function DripPipes({
  pumpOn,
  showWaterFlow,
  paused,
  labelMode,
  selectedId,
  hoveredId,
  highlightedId,
  onSelect,
  onHover,
}) {
  const suctionMeshRef = useRef();
  const flowMeshRef = useRef();
  const dripMeshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const suctionCount = 4;
  const flowCount = 32; // 8 main supply + 24 lateral
  const dripCount = 24;

  useFrame(({ clock }) => {
    const active = pumpOn && showWaterFlow;
    if (suctionMeshRef.current) suctionMeshRef.current.visible = active;
    if (flowMeshRef.current) flowMeshRef.current.visible = active;
    if (dripMeshRef.current) dripMeshRef.current.visible = active;
    if (!active) return;

    const t = paused ? 0.5 : clock.getElapsedTime();

    // 1. Tank -> Pump suction droplets
    if (suctionMeshRef.current) {
      for (let i = 0; i < suctionCount; i++) {
        const p = (t * 1.1 + i / suctionCount) % 1;
        const z = -0.82 + p * 0.6;
        dummy.position.set(3.8, 0.52, z);
        dummy.scale.setScalar(0.95);
        dummy.updateMatrix();
        suctionMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      suctionMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Pump -> Main pipe & 4 lateral drip pipes
    if (flowMeshRef.current) {
      for (let i = 0; i < flowCount; i++) {
        if (i < 8) {
          const p = (t * 0.9 + i / 8) % 1;
          const x = 3.55 - p * 2.05;
          dummy.position.set(x, 0.66, 0.0);
          dummy.scale.setScalar(1.0);
        } else {
          const idx = i - 8;
          const row = idx % 4;
          const slot = Math.floor(idx / 4);
          const p = (t * 0.65 + slot / 6 + row * 0.12) % 1;
          const x = 1.5 - p * 5.0;
          dummy.position.set(x, 0.55, ROW_Z[row] + 0.14);
          dummy.scale.setScalar(0.85);
        }
        dummy.updateMatrix();
        flowMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      flowMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Emitter droplets falling into crop roots
    if (dripMeshRef.current) {
      let idx = 0;
      for (let r = 0; r < ROW_Z.length; r++) {
        for (let c = 0; c < EMITTER_X.length; c++) {
          const p = (t * 1.4 + r * 0.23 + c * 0.17) % 1;
          const y = 0.53 - p * 0.11;
          dummy.position.set(EMITTER_X[c] + 0.12, y, ROW_Z[r] + 0.14);
          dummy.scale.set(0.7, 1.2, 0.7);
          dummy.updateMatrix();
          dripMeshRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      dripMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const isHighlighted =
    selectedId === 'drip_system' ||
    hoveredId === 'drip_system' ||
    highlightedId === 'drip_system';

  const pipeColor = isHighlighted ? '#38bdf8' : '#0284c7';

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onSelect('drip_system');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.('drip_system');
      }}
      onPointerOut={() => onHover?.(null)}
    >
      {/* Tank -> Pump suction pipe */}
      <mesh position={[3.8, 0.52, -0.52]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 0.55, 12]} />
        <meshStandardMaterial
          color={pipeColor}
          emissive={isHighlighted ? '#0284c7' : '#000000'}
          emissiveIntensity={isHighlighted ? 0.35 : 0}
          roughness={0.35}
        />
      </mesh>

      {/* Pump -> Farm main supply line */}
      <mesh position={[2.52, 0.66, 0.0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 2.08, 12]} />
        <meshStandardMaterial
          color={pipeColor}
          emissive={isHighlighted ? '#0284c7' : '#000000'}
          emissiveIntensity={isHighlighted ? 0.35 : 0}
          roughness={0.35}
        />
      </mesh>

      {/* Vertical drop to farm manifold */}
      <mesh position={[1.5, 0.6, 0.0]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.16, 12]} />
        <meshStandardMaterial color={pipeColor} roughness={0.35} />
      </mesh>

      {/* Manifold header across the 4 crop rows */}
      <mesh position={[1.5, 0.55, 0.0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 3.2, 12]} />
        <meshStandardMaterial color={pipeColor} roughness={0.35} />
      </mesh>

      {/* 4 lateral drip irrigation lines */}
      {ROW_Z.map((z, rIdx) => (
        <group key={rIdx}>
          <mesh position={[-1.0, 0.55, z + 0.14]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.028, 0.028, 5.0, 10]} />
            <meshStandardMaterial color={pipeColor} roughness={0.4} />
          </mesh>

          {EMITTER_X.map((x, cIdx) => (
            <mesh key={cIdx} position={[x + 0.12, 0.53, z + 0.14]}>
              <cylinderGeometry args={[0.018, 0.012, 0.04, 8]} />
              <meshStandardMaterial color="#0369a1" roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Instanced animated water particles */}
      <instancedMesh ref={suctionMeshRef} args={[null, null, suctionCount]}>
        <sphereGeometry args={[0.044, 10, 10]} />
        <meshBasicMaterial color="#7dd3fc" />
      </instancedMesh>

      <instancedMesh ref={flowMeshRef} args={[null, null, flowCount]}>
        <sphereGeometry args={[0.042, 10, 10]} />
        <meshBasicMaterial color="#7dd3fc" />
      </instancedMesh>

      <instancedMesh ref={dripMeshRef} args={[null, null, dripCount]}>
        <sphereGeometry args={[0.024, 8, 8]} />
        <meshBasicMaterial color="#38bdf8" />
      </instancedMesh>

      <ComponentLabel
        position={[0.95, 1.15, 1.85]}
        title="DRIP IRRIGATION"
        shortTitle="DRIP IRRIGATION"
        subtitle={pumpOn ? 'FLOWING' : 'IDLE'}
        labelMode={labelMode}
        isSelected={selectedId === 'drip_system'}
        isHighlighted={highlightedId === 'drip_system'}
        statusColor={pumpOn ? 'blue' : 'slate'}
        onSelect={() => onSelect('drip_system')}
      />
    </group>
  );
}
