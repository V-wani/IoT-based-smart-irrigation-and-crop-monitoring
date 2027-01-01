import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { AlertTriangle, CheckCircle2, Info, Play, RotateCcw, Square, X } from 'lucide-react';
import FarmBase from './FarmBase';
import CropRows from './CropRows';
import DripPipes from './DripPipes';
import WaterTank from './WaterTank';
import WaterPump from './WaterPump';
import SoilSensor from './SoilSensor';
import DHT22Sensor from './DHT22Sensor';
import ESP32Board from './ESP32Board';
import RelayModule from './RelayModule';
import SignalPulse from './SignalPulse';
import ModelControls from './ModelControls';
import { COMPONENT_INFO } from '../data/projectConfig';

const CAMERA_PRESETS = {
  isometric: { pos: [7.6, 6.4, 8.0], target: [0.8, 0.5, 0] },
  top: { pos: [0.8, 12.2, 0.01], target: [0.8, 0.5, 0] },
  front: { pos: [0.8, 2.8, 10.8], target: [0.8, 0.6, 0] },
  side: { pos: [11.4, 3.2, 0.0], target: [0.8, 0.6, 0] },
};

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertTriangle className="mb-2 h-8 w-8 text-red-600" />
          <h3 className="text-base font-bold text-red-900">3D WebGL Renderer Unavailable</h3>
          <p className="mt-1 max-w-md text-sm text-red-700">
            Your browser or device could not initialize WebGL for the 3D scene. The live IoT
            simulation dashboard below remains fully functional.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function CameraRig({ cameraAction, controlsRef }) {
  const { camera } = useThree();
  const animRef = useRef(null);

  useEffect(() => {
    if (!cameraAction) return;

    if (cameraAction.type === 'preset') {
      const preset = CAMERA_PRESETS[cameraAction.preset] || CAMERA_PRESETS.isometric;
      animRef.current = {
        goalPos: new THREE.Vector3(...preset.pos),
        goalTarget: new THREE.Vector3(...preset.target),
      };
    } else if (cameraAction.type === 'zoom') {
      const target = controlsRef.current
        ? controlsRef.current.target.clone()
        : new THREE.Vector3(0.8, 0.5, 0);
      const offset = camera.position.clone().sub(target);
      const factor = cameraAction.direction === 'in' ? 0.78 : 1.25;
      const nextDist = THREE.MathUtils.clamp(offset.length() * factor, 4.2, 19);
      offset.setLength(nextDist);
      animRef.current = {
        goalPos: target.clone().add(offset),
        goalTarget: target,
      };
    }
  }, [cameraAction, camera, controlsRef]);

  useFrame((_, delta) => {
    if (!animRef.current || !controlsRef.current) return;
    const step = Math.min(1, delta * 6);
    camera.position.lerp(animRef.current.goalPos, step);
    controlsRef.current.target.lerp(animRef.current.goalTarget, step);
    controlsRef.current.update();

    if (camera.position.distanceTo(animRef.current.goalPos) < 0.05) {
      animRef.current = null;
    }
  });

  return null;
}

function getComponentStatusText(selectedId, simState) {
  switch (selectedId) {
    case 'water_pump':
      if (simState.tankEmptyWarning) return 'OFF – Locked (Tank Empty Safety)';
      return simState.pumpOn ? 'ON – Pumping Water' : 'OFF – Standby';
    case 'relay':
      if (simState.tankEmptyWarning) return 'OPEN – Safety Interlock Active';
      return simState.relayOn ? 'ON (Energized / Closed)' : 'OFF (De-energized)';
    case 'water_tank':
      return simState.tankLevel <= 0
        ? '0% – EMPTY WARNING'
        : `${simState.tankLevel.toFixed(1)}% Available`;
    case 'soil_sensor':
      return `${simState.soilMoisture.toFixed(1)}% Moisture (Start < ${simState.startThreshold}%, Stop ≥ ${simState.stopThreshold}%)`;
    case 'dht22':
      return `${simState.temperature.toFixed(1)}°C | ${simState.humidity.toFixed(1)}% RH`;
    case 'esp32':
      return simState.paused
        ? 'Paused (Simulation Frozen)'
        : `Online – ${simState.mode.toUpperCase()} Mode`;
    case 'drip_system':
      return simState.pumpOn ? 'Active Flow to 4 Crop Rows' : 'Idle (No Flow)';
    default:
      return `${simState.soilMoisture.toFixed(1)}% Soil Moisture`;
  }
}

export default function FarmScene({ simState, demoState, onRunDemo, onCancelDemo }) {
  const containerRef = useRef(null);
  const controlsRef = useRef(null);
  const [labelMode, setLabelMode] = useState('all'); // 'all' | 'minimal' | 'hidden'
  const [showWaterFlow, setShowWaterFlow] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [activeView, setActiveView] = useState('isometric');
  const [cameraAction, setCameraAction] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleCameraPreset = (preset) => {
    setActiveView(preset);
    setCameraAction({ type: 'preset', preset, seq: Date.now() });
  };

  const handleZoom = (direction) => {
    setCameraAction({ type: 'zoom', direction, seq: Date.now() });
  };

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const selectedInfo = selectedId ? COMPONENT_INFO[selectedId] : null;
  const hoveredInfo = hoveredId ? COMPONENT_INFO[hoveredId] : null;
  const highlightedId = demoState?.highlightedComponent || null;

  return (
    <div
      ref={containerRef}
      className={`flex flex-col gap-3 ${
        isFullscreen ? 'fixed inset-0 z-50 bg-slate-100 p-4' : ''
      }`}
    >
      <ModelControls
        onCameraPreset={handleCameraPreset}
        onZoomIn={() => handleZoom('in')}
        onZoomOut={() => handleZoom('out')}
        labelMode={labelMode}
        onChangeLabelMode={setLabelMode}
        showWaterFlow={showWaterFlow}
        onToggleWaterFlow={() => setShowWaterFlow((v) => !v)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        activeView={activeView}
      />

      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-sky-100/70 via-emerald-50/40 to-slate-100 shadow-inner ${
          isFullscreen ? 'flex-1' : 'h-[490px] sm:h-[580px] lg:h-[640px]'
        } ${hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
      >
        <SceneErrorBoundary>
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center text-sm font-medium text-slate-600">
                Loading 3D IoT Farm Environment...
              </div>
            }
          >
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ position: [7.6, 6.4, 8.0], fov: 42, near: 0.1, far: 100 }}
              onPointerMissed={() => setSelectedId(null)}
            >
              <color attach="background" args={['#eef4ef']} />
              <fog attach="fog" args={['#eef4ef', 18, 34]} />

              <ambientLight intensity={0.65} />
              <directionalLight
                position={[8, 12, 7]}
                intensity={1.35}
                castShadow
                shadow-mapSize-width={1024}
                shadow-mapSize-height={1024}
                shadow-camera-near={1}
                shadow-camera-far={30}
                shadow-camera-left={-8}
                shadow-camera-right={8}
                shadow-camera-top={8}
                shadow-camera-bottom={-8}
              />
              <hemisphereLight args={['#e0f2fe', '#6b4f35', 0.4]} />

              <FarmBase
                soilMoisture={simState.soilMoisture}
                selectedId={selectedId}
                hoveredId={hoveredId}
                onSelect={setSelectedId}
                onHover={setHoveredId}
              />

              <CropRows
                paused={simState.paused}
                soilMoisture={simState.soilMoisture}
                labelMode={labelMode}
                selectedId={selectedId}
                hoveredId={hoveredId}
                highlightedId={highlightedId}
                onSelect={setSelectedId}
                onHover={setHoveredId}
              />

              <DripPipes
                pumpOn={simState.pumpOn}
                showWaterFlow={showWaterFlow}
                paused={simState.paused}
                labelMode={labelMode}
                selectedId={selectedId}
                hoveredId={hoveredId}
                highlightedId={highlightedId}
                onSelect={setSelectedId}
                onHover={setHoveredId}
              />

              <WaterTank
                tankLevel={simState.tankLevel}
                pumpOn={simState.pumpOn}
                paused={simState.paused}
                labelMode={labelMode}
                selectedId={selectedId}
                hoveredId={hoveredId}
                highlightedId={highlightedId}
                onSelect={setSelectedId}
                onHover={setHoveredId}
              />

              <WaterPump
                pumpOn={simState.pumpOn}
                tankEmptyWarning={simState.tankEmptyWarning}
                paused={simState.paused}
                labelMode={labelMode}
                selectedId={selectedId}
                hoveredId={hoveredId}
                highlightedId={highlightedId}
                onSelect={setSelectedId}
                onHover={setHoveredId}
              />

              <SoilSensor
                soilMoisture={simState.soilMoisture}
                startThreshold={simState.startThreshold}
                labelMode={labelMode}
                selectedId={selectedId}
                hoveredId={hoveredId}
                highlightedId={highlightedId}
                onSelect={setSelectedId}
                onHover={setHoveredId}
              />

              <DHT22Sensor
                temperature={simState.temperature}
                humidity={simState.humidity}
                labelMode={labelMode}
                selectedId={selectedId}
                hoveredId={hoveredId}
                highlightedId={highlightedId}
                onSelect={setSelectedId}
                onHover={setHoveredId}
              />

              <ESP32Board
                paused={simState.paused}
                labelMode={labelMode}
                selectedId={selectedId}
                hoveredId={hoveredId}
                highlightedId={highlightedId}
                onSelect={setSelectedId}
                onHover={setHoveredId}
              />

              <RelayModule
                relayOn={simState.relayOn}
                tankEmptyWarning={simState.tankEmptyWarning}
                labelMode={labelMode}
                selectedId={selectedId}
                hoveredId={hoveredId}
                highlightedId={highlightedId}
                onSelect={setSelectedId}
                onHover={setHoveredId}
              />

              <SignalPulse signalStep={demoState?.signalStep} />

              <OrbitControls
                ref={controlsRef}
                target={[0.8, 0.5, 0]}
                enableDamping
                dampingFactor={0.08}
                minDistance={4.2}
                maxDistance={19}
                maxPolarAngle={Math.PI / 2 - 0.05}
              />
              <CameraRig cameraAction={cameraAction} controlsRef={controlsRef} />
            </Canvas>
          </Suspense>
        </SceneErrorBoundary>

        {/* Top-left badge & color legend */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-2">
          <div className="inline-flex items-center gap-2 rounded-lg border border-white/50 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                simState.tankEmptyWarning
                  ? 'bg-red-500 animate-pulse'
                  : simState.pumpOn
                    ? 'bg-emerald-500 animate-pulse'
                    : 'bg-slate-400'
              }`}
            />
            <span>
              {simState.tankEmptyWarning
                ? 'Water tank empty – irrigation stopped'
                : simState.pumpOn
                  ? 'Irrigation Active'
                  : 'System Monitoring'}
            </span>
          </div>

          <div className="hidden sm:flex flex-wrap items-center gap-3 rounded-lg border border-white/50 bg-white/85 px-3 py-1.5 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur">
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-500" /> Water Flow
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Control Signals
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Active
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Fault / Empty
            </span>
          </div>

          {/* Hover Tooltip */}
          {hoveredInfo && !selectedInfo && (
            <div className="animate-popover inline-flex w-fit items-center gap-2 rounded-lg border border-emerald-300 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-white shadow-md backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>{hoveredInfo.name}</span>
              <span className="text-[10px] font-normal text-slate-300">(Click to inspect)</span>
            </div>
          )}
        </div>

        {/* 7-Stage Demo Floating Notification */}
        {(demoState?.active || demoState?.completed) && (
          <div className="animate-popover absolute right-3 top-3 z-20 w-80 max-w-[calc(100%-1.5rem)] rounded-xl border border-amber-300 bg-white/95 p-3.5 shadow-xl backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {demoState.completed ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse" />
                )}
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-forest-900">
                  {demoState.stageTitle}
                </span>
              </div>
              <button
                type="button"
                onClick={onCancelDemo}
                title="Close Demo Banner"
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{demoState.message}</p>

            {/* Stage progress bar */}
            <div className="mt-2.5 flex gap-1">
              {[1, 2, 3, 4, 5, 6, 7].map((s) => (
                <div
                  key={s}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    s <= demoState.stage ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>

            {demoState.completed && demoState.finalReadings && (
              <div className="mt-2.5 rounded-lg bg-emerald-50 p-2 text-[11px] font-mono tabular-nums text-forest-900">
                Final: Moisture {demoState.finalReadings.soilMoisture.toFixed(1)}% • Tank{' '}
                {demoState.finalReadings.tankLevel.toFixed(1)}%
              </div>
            )}

            <div className="mt-2.5 flex items-center justify-end gap-2">
              {demoState.active ? (
                <button
                  type="button"
                  onClick={onCancelDemo}
                  className="btn-tactile inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-900"
                >
                  <Square className="h-3 w-3" /> Stop Demo
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRunDemo}
                  className="btn-tactile inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                >
                  <RotateCcw className="h-3 w-3" /> Replay Demo
                </button>
              )}
            </div>
          </div>
        )}

        {/* Bottom-left interaction hint */}
        <div className="pointer-events-none absolute bottom-3 left-3 hidden rounded-lg bg-slate-900/75 px-3 py-1.5 text-[11px] text-slate-100 backdrop-blur sm:block">
          Drag to rotate • Scroll to zoom • Right-click to pan • Click any component to inspect
        </div>

        {/* Selected Component Inspector Card */}
        {selectedInfo && (
          <div className="animate-popover absolute bottom-3 right-3 z-20 w-80 sm:w-96 max-w-[calc(100%-1.5rem)] rounded-xl border border-emerald-200 bg-white/95 p-4 shadow-xl backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-forest-900">
                  <Info className="h-3 w-3" /> {selectedInfo.category}
                </span>
                <h4 className="mt-1 text-sm font-bold text-slate-900">{selectedInfo.name}</h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
              <p>
                <strong className="text-slate-800">Purpose:</strong> {selectedInfo.purpose}
              </p>
              <p>
                <strong className="text-forest-900">I/O Relationship:</strong>{' '}
                {selectedInfo.ioRelationship}
              </p>
              <p>
                <strong className="text-slate-800">Technical Details:</strong>{' '}
                {selectedInfo.technicalExplanation}
              </p>
            </div>
            <div className="mt-3 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-slate-800">
              Status:{' '}
              <span className="text-forest-800">
                {getComponentStatusText(selectedId, simState)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
