import React from 'react';
import ComponentLabel from './ComponentLabel';

export default function SoilSensor({
  soilMoisture,
  startThreshold,
  labelMode,
  selectedId,
  hoveredId,
  highlightedId,
  onSelect,
  onHover,
}) {
  const isDry = soilMoisture < startThreshold;
  const ledColor = isDry ? '#f59e0b' : '#22c55e';
  const isHighlighted =
    selectedId === 'soil_sensor' ||
    hoveredId === 'soil_sensor' ||
    highlightedId === 'soil_sensor';

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onSelect('soil_sensor');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.('soil_sensor');
      }}
      onPointerOut={() => onHover?.(null)}
    >
      {/* Probe inserted into crop row 2 */}
      <group position={[-0.35, 0.54, -0.5]}>
        <mesh position={[-0.035, 0.02, 0]} castShadow>
          <boxGeometry args={[0.02, 0.24, 0.015]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0.035, 0.02, 0]} castShadow>
          <boxGeometry args={[0.02, 0.24, 0.015]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* PCB sensor head */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[0.16, 0.22, 0.03]} />
          <meshStandardMaterial
            color="#0f3d24"
            emissive={isHighlighted ? '#f59e0b' : '#000000'}
            emissiveIntensity={isHighlighted ? 0.45 : 0}
            roughness={0.5}
          />
        </mesh>

        <mesh position={[0, 0.24, 0.02]}>
          <boxGeometry args={[0.06, 0.06, 0.015]} />
          <meshStandardMaterial color="#111827" roughness={0.4} />
        </mesh>

        <mesh position={[0.045, 0.3, 0.02]}>
          <sphereGeometry args={[0.018, 10, 10]} />
          <meshStandardMaterial color={ledColor} emissive={ledColor} emissiveIntensity={1.1} />
        </mesh>
      </group>

      {/* Amber signal wire routed from sensor to ESP32 */}
      <mesh position={[0.92, 0.48, -0.5]}>
        <boxGeometry args={[2.55, 0.02, 0.02]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} />
      </mesh>
      <mesh position={[2.2, 0.44, 0.48]}>
        <boxGeometry args={[0.02, 0.02, 1.96]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} />
      </mesh>
      <mesh position={[2.42, 0.42, 1.45]}>
        <boxGeometry args={[0.45, 0.02, 0.02]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} />
      </mesh>

      <ComponentLabel
        position={[-0.35, 1.38, -0.5]}
        title="SOIL SENSOR"
        shortTitle="SOIL SENSOR"
        subtitle={`${soilMoisture.toFixed(1)}% moisture`}
        labelMode={labelMode}
        isSelected={selectedId === 'soil_sensor'}
        isHighlighted={isHighlighted}
        statusColor={isDry ? 'amber' : 'emerald'}
        onSelect={() => onSelect('soil_sensor')}
      />
    </group>
  );
}
