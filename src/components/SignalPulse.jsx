import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Animates a glowing amber signal packet travelling along the PCB wiring
 * during the 7-stage irrigation demonstration.
 */
export default function SignalPulse({ signalStep }) {
  const pulseRef = useRef();

  useFrame(({ clock }) => {
    if (!pulseRef.current || !signalStep) return;
    const t = (clock.getElapsedTime() * 0.85) % 1;

    if (signalStep === 'sensor_to_esp32') {
      // Path: (-0.35, 0.48, -0.5) -> (2.2, 0.46, -0.5) -> (2.2, 0.42, 1.45) -> (2.95, 0.42, 1.45)
      if (t < 0.45) {
        const p = t / 0.45;
        pulseRef.current.position.set(-0.35 + p * 2.55, 0.5, -0.5);
      } else if (t < 0.85) {
        const p = (t - 0.45) / 0.4;
        pulseRef.current.position.set(2.2, 0.45, -0.5 + p * 1.95);
      } else {
        const p = (t - 0.85) / 0.15;
        pulseRef.current.position.set(2.2 + p * 0.75, 0.44, 1.45);
      }
    } else if (signalStep === 'esp32_to_relay') {
      // Path: (2.95, 0.42, 1.45) -> (4.05, 0.42, 1.45)
      pulseRef.current.position.set(2.95 + t * 1.1, 0.44, 1.45);
    }
  });

  if (!signalStep) return null;

  return (
    <mesh ref={pulseRef}>
      <sphereGeometry args={[0.075, 14, 14]} />
      <meshStandardMaterial
        color="#fbbf24"
        emissive="#f59e0b"
        emissiveIntensity={2.2}
      />
    </mesh>
  );
}
