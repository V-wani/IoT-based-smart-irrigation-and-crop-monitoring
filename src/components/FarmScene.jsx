import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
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
  isometric: { pos: [7.8, 6.5, 8.2], target: [0.8, 0.5, 0] },
  top: { pos: [0.8, 12.4, 0.01], target: [0.8, 0.5, 0] },
  front: { pos: [0.8, 2.9, 11.0], target: [0.8, 0.6, 0] },
  side: { pos: [11.6, 3.2, 0.0], target: [0.8, 0.6, 0] },
};

const DEMO_CAMERA_FOCUS = {
  overview: { pos: [7.8, 6.5, 8.2], target: [0.8, 0.5, 0] },
  soil_sensor: { pos: [5.4, 5.2, 6.4], target: [-0.3, 0.6, -0.3] },
  dht22_esp32: { pos: [7.2, 5.0, 6.8], target: [2.6, 0.6, 0.8] },
  relay_pump: { pos: [7.6, 4.9, 6.4], target: [3.2, 0.7, 0.4] },
  pipeline: { pos: [6.4, 5.8, 7.2], target: [0.5, 0.6, 0.2] },
  water_tank: { pos: [7.8, 5.6, 6.2], target: [2.6, 1.0, -0.8] },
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

function SceneEntrance({ children }) {
  const groupRef = useRef();
  const progressRef = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current || progressRef.current >= 1) return;
    progressRef.current = Math.min(1, progressRef.current + delta * 2.2);
    const ease = 1 - Math.pow(1 - progressRef.current, 3);
    const s = 0.94 + ease * 0.06;
    groupRef.current.scale.setScalar(s);
    groupRef.current.position.y = (1 - ease) * -0.18;
  });

  return <group ref={groupRef}>{children}</group>;
}

function CameraRig({ cameraAction, demoCameraFocus, userInteractingRef, controlsRef }) {
  const { camera } = useThree();
  const animRef = useRef(null);

  useEffect(() => {
    if (!cameraAction) return;

    if (cameraAction.type === 'preset') {
      const preset = CAMERA_PRESETS[cameraAction.preset] || CAMERA_PRESETS.isometric;
      animRef.current = {
        goalPos: new THREE.Vector3(...preset.pos),
        goalTarget: new THREE.Vector3(...preset.target),
        speed: 6,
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
        speed: 6,
      };
    }
  }, [cameraAction, camera, controlsRef]);

  useEffect(() => {
    if (!demoCameraFocus || userInteractingRef.current) return;
    const focus = DEMO_CAMERA_FOCUS[demoCameraFocus];
    if (!focus) return;
    animRef.current = {
      goalPos: new THREE.Vector3(...focus.pos),
      goalTarget: new THREE.Vector3(...focus.target),
      speed: 2.2, // Subtle, smooth presentation camera movement
    };
  }, [demoCameraFocus, userInteractingRef]);

  useFrame((_, delta) => {
    if (!animRef.current || !controlsRef.current) return;
    if (userInteractingRef.current) {
      animRef.current = null;
      return;
    }
    const step = Math.min(1, delta * (animRef.current.speed || 4));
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
        ? '0% – EMPTY (Simulated Tank Availability)'
        : `${simState.tankLevel.toFixed(1)}% Available (Simulated Input)`;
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

export default function FarmScene({
  simState,
  demoState,
  voice,
  onRunDemo,
  onTogglePlayPause,
  onToggleSound,
  onCancelDemo,
}) {
  const containerRef = useRef(null);
  const controlsRef = useRef(null);
  const userInteractingRef = useRef(false);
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
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isFullscreen && !document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen]);

  const handleCameraPreset = (preset) => {
    setActiveView(preset);
    setCameraAction({ type: 'preset', preset, seq: Date.now() });
  };

  const handleZoom = (direction) => {
    setCameraAction({ type: 'zoom', direction, seq: Date.now() });
  };

  const handleEnterFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (containerRef.current.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
      setIsFullscreen(true);
    } catch {
      // Graceful fallback if browser blocks native Fullscreen API
      setIsFullscreen(true);
    }
  };

  const handleExitFullscreen = async () => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
    setIsFullscreen(false);
  };

  const selectedInfo = selectedId ? COMPONENT_INFO[selectedId] : null;
  const hoveredInfo = hoveredId ? COMPONENT_INFO[hoveredId] : null;
  const highlightedId = demoState?.highlightedComponent || null;
  const isPlaying = Boolean(demoState?.active && !demoState?.paused);

  return (
    <div
      ref={containerRef}
      className={`flex flex-col gap-3 ${
        isFullscreen ? 'fixed inset-0 z-50 h-screen w-screen bg-[#eef3ee] p-3 sm:p-4' : 'relative'
      }`}
    >
      {/* Normal Mode Toolbar (Hidden in Fullscreen Presentation Mode) */}
      {!isFullscreen && (
        <ModelControls
          onCameraPreset={handleCameraPreset}
          onZoomIn={() => handleZoom('in')}
          onZoomOut={() => handleZoom('out')}
          labelMode={labelMode}
          onChangeLabelMode={setLabelMode}
          showWaterFlow={showWaterFlow}
          onToggleWaterFlow={() => setShowWaterFlow((v) => !v)}
          onEnterFullscreen={handleEnterFullscreen}
          activeView={activeView}
        />
      )}

      {/* Dedicated 3D Viewport Wrapper */}
      <div
        className={`relative z-0 w-full rounded-2xl border border-stone-200 bg-gradient-to-b from-[#eef3ee] to-[#e4ebe4] shadow-sm ${
          isFullscreen ? 'flex-1 min-h-0' : 'h-[500px] sm:h-[580px] lg:h-[640px]'
        } ${hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
      >
        {/* Layer 1 & 2 (z-0 / z-10): 3D Canvas & Drei Html Labels */}
        <div className="absolute inset-0 z-0 overflow-hidden rounded-2xl">
          <SceneErrorBoundary>
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center text-sm font-medium text-stone-600">
                  Loading 3D IoT Farm Environment...
                </div>
              }
            >
              <Canvas
                shadows
                dpr={[1, 2]}
                camera={{ position: [7.8, 6.5, 8.2], fov: 42, near: 0.1, far: 100 }}
                onPointerMissed={() => setSelectedId(null)}
              >
                <color attach="background" args={['#eef3ee']} />
                <fog attach="fog" args={['#eef3ee', 19, 36]} />

                <ambientLight intensity={0.68} />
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

                <SceneEntrance>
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
                    labelMode={isFullscreen ? 'minimal' : labelMode}
                    selectedId={selectedId}
                    hoveredId={hoveredId}
                    highlightedId={highlightedId}
                    onSelect={setSelectedId}
                    onHover={setHoveredId}
                  />

                  <DripPipes
                    pumpOn={simState.pumpOn}
                    showWaterFlow={isFullscreen ? true : showWaterFlow}
                    paused={simState.paused}
                    labelMode={isFullscreen ? 'minimal' : labelMode}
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
                    labelMode={isFullscreen ? 'minimal' : labelMode}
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
                    labelMode={isFullscreen ? 'minimal' : labelMode}
                    selectedId={selectedId}
                    hoveredId={hoveredId}
                    highlightedId={highlightedId}
                    onSelect={setSelectedId}
                    onHover={setHoveredId}
                  />

                  <SoilSensor
                    soilMoisture={simState.soilMoisture}
                    startThreshold={simState.startThreshold}
                    labelMode={isFullscreen ? 'minimal' : labelMode}
                    selectedId={selectedId}
                    hoveredId={hoveredId}
                    highlightedId={highlightedId}
                    onSelect={setSelectedId}
                    onHover={setHoveredId}
                  />

                  <DHT22Sensor
                    temperature={simState.temperature}
                    humidity={simState.humidity}
                    labelMode={isFullscreen ? 'minimal' : labelMode}
                    selectedId={selectedId}
                    hoveredId={hoveredId}
                    highlightedId={highlightedId}
                    onSelect={setSelectedId}
                    onHover={setHoveredId}
                  />

                  <ESP32Board
                    paused={simState.paused}
                    labelMode={isFullscreen ? 'minimal' : labelMode}
                    selectedId={selectedId}
                    hoveredId={hoveredId}
                    highlightedId={highlightedId}
                    onSelect={setSelectedId}
                    onHover={setHoveredId}
                  />

                  <RelayModule
                    relayOn={simState.relayOn}
                    tankEmptyWarning={simState.tankEmptyWarning}
                    labelMode={isFullscreen ? 'minimal' : labelMode}
                    selectedId={selectedId}
                    hoveredId={hoveredId}
                    highlightedId={highlightedId}
                    onSelect={setSelectedId}
                    onHover={setHoveredId}
                  />

                  <SignalPulse signalStep={demoState?.signalStep} />
                </SceneEntrance>

                <OrbitControls
                  ref={controlsRef}
                  target={[0.8, 0.5, 0]}
                  enableDamping
                  dampingFactor={0.08}
                  minDistance={4.2}
                  maxDistance={19}
                  maxPolarAngle={Math.PI / 2 - 0.05}
                  onStart={() => {
                    userInteractingRef.current = true;
                  }}
                  onEnd={() => {
                    userInteractingRef.current = false;
                  }}
                />
                <CameraRig
                  cameraAction={cameraAction}
                  demoCameraFocus={demoState?.active ? demoState?.cameraFocus : null}
                  userInteractingRef={userInteractingRef}
                  controlsRef={controlsRef}
                />
              </Canvas>
            </Suspense>
          </SceneErrorBoundary>
        </div>

        {/* Layer 3 & 4 (z-20 / z-30): Floating Status, Playback Controls, Subtitles & Inspector */}
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-3">
          {/* Top Row */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            {/* Top-Left: Live System Readout */}
            <div className="flex flex-col gap-2">
              <div className="inline-flex w-fit flex-wrap items-center gap-3 rounded-xl border border-stone-200/90 bg-white/90 px-3.5 py-2 text-xs font-semibold text-stone-800 shadow-sm backdrop-blur">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      simState.tankEmptyWarning
                        ? 'bg-red-500 animate-pulse'
                        : simState.pumpOn
                          ? 'bg-emerald-600 animate-pulse'
                          : 'bg-stone-400'
                    }`}
                  />
                  <span>
                    {simState.tankEmptyWarning
                      ? 'Water tank empty – irrigation stopped'
                      : simState.pumpOn
                        ? 'Pump ON'
                        : 'Pump OFF'}
                  </span>
                </span>
                <span className="border-l border-stone-200 pl-3 font-mono tabular-nums text-stone-700">
                  Moisture: <strong>{simState.soilMoisture.toFixed(1)}%</strong>
                </span>
                <span className="border-l border-stone-200 pl-3 font-mono tabular-nums text-stone-700">
                  Tank: <strong>{simState.tankLevel.toFixed(1)}%</strong>
                </span>
                {isFullscreen && (
                  <>
                    <span className="hidden sm:inline border-l border-stone-200 pl-3 font-mono tabular-nums text-stone-700">
                      Temp: <strong>{simState.temperature.toFixed(1)}°C</strong>
                    </span>
                    <span className="hidden sm:inline border-l border-stone-200 pl-3 font-mono tabular-nums text-stone-700">
                      Humidity: <strong>{simState.humidity.toFixed(1)}%</strong>
                    </span>
                    <span className="hidden md:inline border-l border-stone-200 pl-3 font-mono tabular-nums text-stone-700">
                      Relay: <strong>{simState.relayOn ? 'ON' : 'OFF'}</strong>
                    </span>
                  </>
                )}
              </div>

              {!isFullscreen && (
                <div className="hidden sm:flex w-fit flex-wrap items-center gap-3 rounded-lg border border-stone-200/80 bg-white/85 px-3 py-1.5 text-[11px] font-medium text-stone-700 shadow-sm backdrop-blur">
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-sky-600" /> Water Flow
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-amber-500" /> Control Signals
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-600" /> Active
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-red-500" /> Fault / Empty
                  </span>
                </div>
              )}

              {hoveredInfo && !selectedInfo && (
                <div className="animate-popover inline-flex w-fit items-center gap-2 rounded-lg border border-emerald-300 bg-stone-900/90 px-3 py-1.5 text-xs font-semibold text-white shadow-md backdrop-blur">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span>{hoveredInfo.name}</span>
                  <span className="text-[10px] font-normal text-stone-300">(Click to inspect)</span>
                </div>
              )}
            </div>

            {/* Top-Right: Exit Fullscreen (only in Fullscreen) + Active Demo Stage Card */}
            <div className="pointer-events-auto flex flex-col items-end gap-2">
              {isFullscreen && (
                <button
                  type="button"
                  onClick={handleExitFullscreen}
                  title="Exit Fullscreen (Esc)"
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white/95 px-3 py-2 text-xs font-bold text-stone-800 shadow-sm backdrop-blur hover:bg-stone-100"
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span>Exit</span>
                </button>
              )}

              {(demoState?.active || demoState?.completed) && (
                <div className="animate-popover w-80 max-w-[calc(100vw-2.5rem)] rounded-xl border border-amber-300 bg-white/95 p-3.5 shadow-xl backdrop-blur-md">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {demoState.completed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            demoState.paused ? 'bg-amber-400' : 'bg-amber-500 animate-pulse'
                          }`}
                        />
                      )}
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-forest-900">
                        {demoState.stageTitle} ({demoState.stage}/{demoState.totalStages})
                      </span>
                    </div>
                    {!isFullscreen && (
                      <button
                        type="button"
                        onClick={onCancelDemo}
                        title="Close Demo Banner"
                        className="rounded p-0.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Live Narration Subtitle */}
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-700">
                    {voice.currentSubtitle || demoState.message}
                  </p>

                  {/* Stage progress bar */}
                  <div className="mt-2.5 flex gap-1">
                    {Array.from({ length: demoState.totalStages || 11 }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          idx + 1 <= demoState.stage ? 'bg-emerald-600' : 'bg-stone-200'
                        }`}
                      />
                    ))}
                  </div>

                  {demoState.completed && demoState.finalReadings && (
                    <div className="mt-2.5 rounded-lg bg-emerald-50 p-2 font-mono text-[11px] tabular-nums text-forest-900">
                      Final: Moisture {demoState.finalReadings.soilMoisture.toFixed(1)}% • Tank{' '}
                      {demoState.finalReadings.tankLevel.toFixed(1)}% • Pump OFF
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Row: ONLY THREE Playback Controls in Fullscreen + Inspector Card */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            {/* Minimal Floating 3-Button Playback Bar (Always visible in Fullscreen, and shown when demo is active) */}
            {(isFullscreen || demoState?.active || demoState?.completed) && (
              <div className="pointer-events-auto relative z-30 flex items-center gap-2 rounded-2xl border border-stone-200/90 bg-white/95 p-2 shadow-xl backdrop-blur-md">
                {/* BUTTON 1: REPLAY */}
                <button
                  type="button"
                  onClick={onRunDemo}
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-stone-100 px-3.5 py-2 text-xs font-bold text-stone-800 hover:bg-stone-200"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Replay</span>
                </button>

                {/* BUTTON 2: PLAY / PAUSE */}
                <button
                  type="button"
                  onClick={onTogglePlayPause}
                  className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm ${
                    isPlaying
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-forest-900 hover:bg-emerald-800'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-4 w-4" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                {/* BUTTON 3: SOUND ON / OFF */}
                <button
                  type="button"
                  onClick={onToggleSound}
                  className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                    voice.soundEnabled
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {voice.soundEnabled ? (
                    <>
                      <Volume2 className="h-4 w-4" />
                      <span>Sound ON</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-4 w-4" />
                      <span>Sound OFF</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {!isFullscreen && !demoState?.active && !demoState?.completed && (
              <div className="hidden rounded-lg bg-stone-900/75 px-3 py-1.5 text-[11px] text-stone-100 backdrop-blur sm:block">
                Drag to rotate • Scroll to zoom • Right-click to pan • Click any component to inspect
              </div>
            )}

            {selectedInfo && (
              <div className="pointer-events-auto animate-popover max-h-[340px] w-80 sm:w-96 max-w-[calc(100vw-2.5rem)] overflow-y-auto rounded-xl border border-stone-200 bg-white/95 p-4 shadow-xl backdrop-blur-md">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-forest-900">
                      <Info className="h-3 w-3" /> {selectedInfo.category}
                    </span>
                    <h4 className="mt-1 text-sm font-bold text-stone-900">{selectedInfo.name}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-stone-600">
                  <p>
                    <strong className="text-stone-900">Purpose:</strong> {selectedInfo.purpose}
                  </p>
                  <p>
                    <strong className="text-forest-900">Input / Output:</strong>{' '}
                    {selectedInfo.ioRelationship}
                  </p>
                  <p>
                    <strong className="text-stone-900">Engineering Note:</strong>{' '}
                    {selectedInfo.technicalExplanation}
                  </p>
                </div>
                <div className="mt-3 rounded-lg bg-stone-100 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-stone-800">
                  Status:{' '}
                  <span className="text-forest-800">
                    {getComponentStatusText(selectedId, simState)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
