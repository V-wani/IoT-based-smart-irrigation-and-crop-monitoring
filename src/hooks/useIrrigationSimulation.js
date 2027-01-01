import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_SIMULATION_STATE } from '../data/projectConfig';
import {
  clamp,
  evaluateIrrigationControl,
  normalizeThresholds,
  stepSimulationState,
} from '../utils/irrigationLogic';
import { NARRATION_CUES, useVoiceNarration } from './useVoiceNarration';

function formatTimestamp(date) {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function applyControl(state) {
  const control = evaluateIrrigationControl({
    soilMoisture: state.soilMoisture,
    tankLevel: state.tankLevel,
    startThreshold: state.startThreshold,
    stopThreshold: state.stopThreshold,
    mode: state.mode,
    currentPumpOn: state.pumpOn,
    manualPumpRequest: state.manualPumpRequest,
  });

  return {
    ...state,
    pumpOn: control.pumpOn,
    relayOn: control.relayOn,
    tankEmptyWarning: control.tankEmptyWarning,
    manualPumpRequest:
      state.mode === 'manual' && control.tankEmptyWarning ? false : state.manualPumpRequest,
  };
}

const INITIAL_DEMO_STATE = {
  active: false,
  paused: false,
  stageIndex: 0,
  stage: 0,
  totalStages: NARRATION_CUES.length,
  stageTitle: '',
  message: '',
  highlightedComponent: null,
  signalStep: null,
  cameraFocus: null,
  completed: false,
  finalReadings: null,
};

export function useIrrigationSimulation() {
  const [simState, setSimState] = useState(() => applyControl(DEFAULT_SIMULATION_STATE));
  const [demoState, setDemoState] = useState(INITIAL_DEMO_STATE);
  const [simMeta, setSimMeta] = useState(() => ({
    elapsedSeconds: 0,
    lastUpdated: formatTimestamp(new Date()),
  }));
  const [history, setHistory] = useState(() => [
    {
      time: formatTimestamp(new Date()),
      soilMoisture: DEFAULT_SIMULATION_STATE.soilMoisture,
      temperature: DEFAULT_SIMULATION_STATE.temperature,
      humidity: DEFAULT_SIMULATION_STATE.humidity,
      tankLevel: DEFAULT_SIMULATION_STATE.tankLevel,
    },
  ]);

  const voice = useVoiceNarration();
  const demoActiveRef = useRef(false);
  const demoPausedRef = useRef(false);
  const stageIndexRef = useRef(-1);
  const fallbackTimerRef = useRef(null);
  const stageEndAtRef = useRef(0);
  const remainingMsRef = useRef(0);

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const completeDemo = useCallback(() => {
    demoActiveRef.current = false;
    demoPausedRef.current = false;
    clearFallbackTimer();
    setSimState((prev) => {
      const finalized = applyControl({
        ...prev,
        soilMoisture: Math.max(prev.soilMoisture, prev.stopThreshold),
        paused: false,
      });
      setDemoState({
        active: false,
        paused: false,
        stageIndex: NARRATION_CUES.length - 1,
        stage: NARRATION_CUES.length,
        totalStages: NARRATION_CUES.length,
        stageTitle: 'DEMONSTRATION COMPLETED',
        message: 'DEMONSTRATION COMPLETED',
        highlightedComponent: null,
        signalStep: null,
        cameraFocus: 'overview',
        completed: true,
        finalReadings: {
          soilMoisture: finalized.soilMoisture,
          tankLevel: finalized.tankLevel,
          temperature: finalized.temperature,
          humidity: finalized.humidity,
        },
      });
      return finalized;
    });
  }, [clearFallbackTimer]);

  const applyVisualStage = useCallback((index) => {
    if (!demoActiveRef.current || index === stageIndexRef.current) return;
    if (index >= NARRATION_CUES.length) {
      completeDemo();
      return;
    }

    stageIndexRef.current = index;
    const cue = NARRATION_CUES[index];

    if (cue.id === 'stage1') {
      setSimState({
        ...DEFAULT_SIMULATION_STATE,
        soilMoisture: 20,
        tankLevel: 85,
        temperature: 28,
        humidity: 60,
        mode: 'automatic',
        pumpOn: false,
        relayOn: false,
        paused: true,
      });
    } else if (cue.id === 'stage2') {
      setSimState((prev) => ({
        ...prev,
        soilMoisture: 20,
        tankLevel: 85,
        temperature: 28,
        humidity: 60,
        pumpOn: false,
        relayOn: false,
        paused: true,
      }));
    } else if (cue.id === 'stage5') {
      setSimState((prev) => ({
        ...prev,
        relayOn: true,
        pumpOn: false,
        paused: true,
      }));
    } else if (cue.id === 'stage6') {
      setSimState((prev) =>
        applyControl({
          ...prev,
          mode: 'automatic',
          paused: true,
        })
      );
    } else if (cue.id === 'stage7' || cue.id === 'stage8') {
      setSimState((prev) => ({
        ...prev,
        paused: false,
      }));
    } else if (cue.id === 'stage9') {
      setSimState((prev) =>
        applyControl({
          ...prev,
          soilMoisture: Math.max(prev.soilMoisture, prev.stopThreshold),
          paused: false,
        })
      );
    }

    voice.setCurrentSubtitle(cue.text);
    setDemoState({
      active: true,
      paused: false,
      stageIndex: index,
      stage: cue.stageNumber,
      totalStages: NARRATION_CUES.length,
      stageTitle: cue.stageTitle,
      message: cue.text,
      highlightedComponent: cue.highlight,
      signalStep: cue.signalStep,
      cameraFocus: cue.cameraFocus,
      completed: false,
      finalReadings: null,
    });
  }, [completeDemo, voice]);

  // Schedules fallback progression when Sound is OFF or browser doesn't emit onboundary
  const scheduleFallbackTick = useCallback(
    (index, customMs = null) => {
      clearFallbackTimer();
      if (!demoActiveRef.current || demoPausedRef.current) return;
      if (index >= NARRATION_CUES.length) {
        completeDemo();
        return;
      }

      const cue = NARRATION_CUES[index];
      const duration = customMs ?? cue.fallbackDurationMs;
      stageEndAtRef.current = Date.now() + duration;

      fallbackTimerRef.current = setTimeout(() => {
        if (!demoActiveRef.current || demoPausedRef.current) return;
        // If boundary events are actively driving narration, let onboundary/onend lead
        if (voice.soundEnabled && voice.boundarySeenRef.current) {
          return;
        }
        const nextIdx = index + 1;
        if (nextIdx >= NARRATION_CUES.length) {
          completeDemo();
        } else {
          applyVisualStage(nextIdx);
          scheduleFallbackTick(nextIdx);
        }
      }, duration);
    },
    [clearFallbackTimer, completeDemo, applyVisualStage, voice]
  );

  const cancelDemo = useCallback(() => {
    demoActiveRef.current = false;
    demoPausedRef.current = false;
    stageIndexRef.current = -1;
    clearFallbackTimer();
    voice.stopSpeech();
    voice.setCurrentSubtitle('');
    setDemoState(INITIAL_DEMO_STATE);
    setSimState((prev) => ({ ...prev, paused: false }));
  }, [clearFallbackTimer, voice]);

  useEffect(() => {
    return () => {
      demoActiveRef.current = false;
      clearFallbackTimer();
    };
  }, [clearFallbackTimer]);

  // Single simulation tick every 1 second
  useEffect(() => {
    const interval = setInterval(() => {
      setSimState((prev) => {
        if (prev.paused) return prev;
        const next = stepSimulationState(prev, 1);
        const nowStr = formatTimestamp(new Date());

        setSimMeta((m) => ({
          elapsedSeconds: m.elapsedSeconds + 1,
          lastUpdated: nowStr,
        }));

        setHistory((prevHist) => {
          const point = {
            time: nowStr,
            soilMoisture: Number(next.soilMoisture.toFixed(1)),
            temperature: Number(next.temperature.toFixed(1)),
            humidity: Number(next.humidity.toFixed(1)),
            tankLevel: Number(next.tankLevel.toFixed(1)),
          };
          const updated = [...prevHist, point];
          return updated.length > 30 ? updated.slice(updated.length - 30) : updated;
        });

        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const runIrrigationDemo = useCallback(() => {
    clearFallbackTimer();
    voice.stopSpeech();
    demoActiveRef.current = true;
    demoPausedRef.current = false;
    stageIndexRef.current = -1;
    setSimMeta({
      elapsedSeconds: 0,
      lastUpdated: formatTimestamp(new Date()),
    });

    applyVisualStage(0);

    const startedVoice = voice.speakContinuousFrom(0, {
      onCueBoundary: (cueIdx) => {
        if (!demoActiveRef.current || demoPausedRef.current) return;
        if (cueIdx > stageIndexRef.current) {
          applyVisualStage(cueIdx);
        }
      },
      onComplete: () => {
        if (demoActiveRef.current && !demoPausedRef.current) {
          completeDemo();
        }
      },
    });

    if (!startedVoice) {
      scheduleFallbackTick(0);
    } else {
      // Safety fallback in case browser voice doesn't emit onboundary
      scheduleFallbackTick(0);
    }
  }, [clearFallbackTimer, voice, applyVisualStage, completeDemo, scheduleFallbackTick]);

  const pauseDemo = useCallback(() => {
    if (!demoActiveRef.current || demoPausedRef.current) return;
    demoPausedRef.current = true;
    clearFallbackTimer();
    remainingMsRef.current = Math.max(500, stageEndAtRef.current - Date.now());
    voice.pauseVoice();
    setSimState((prev) => ({ ...prev, paused: true }));
    setDemoState((prev) => ({ ...prev, paused: true }));
  }, [clearFallbackTimer, voice]);

  const resumeDemo = useCallback(() => {
    if (!demoActiveRef.current || !demoPausedRef.current) return;
    demoPausedRef.current = false;
    const idx = Math.max(0, stageIndexRef.current);
    const cue = NARRATION_CUES[idx];

    if (cue && (cue.id === 'stage7' || cue.id === 'stage8' || cue.id === 'stage9')) {
      setSimState((prev) => ({ ...prev, paused: false }));
    }

    setDemoState((prev) => ({ ...prev, paused: false }));

    if (voice.soundEnabled) {
      if (window.speechSynthesis?.paused) {
        voice.resumeVoice();
      } else {
        // Sound was turned ON while paused, so start coherently from current stage
        voice.speakContinuousFrom(cue.startChar, {
          onCueBoundary: (cueIdx) => {
            if (!demoActiveRef.current || demoPausedRef.current) return;
            if (cueIdx > stageIndexRef.current) {
              applyVisualStage(cueIdx);
            }
          },
          onComplete: () => {
            if (demoActiveRef.current && !demoPausedRef.current) {
              completeDemo();
            }
          },
        });
      }
    }

    scheduleFallbackTick(idx, remainingMsRef.current);
  }, [voice, applyVisualStage, completeDemo, scheduleFallbackTick]);

  const toggleDemoPlayPause = useCallback(() => {
    if (!demoActiveRef.current) {
      runIrrigationDemo();
      return;
    }
    if (demoPausedRef.current) {
      resumeDemo();
    } else {
      pauseDemo();
    }
  }, [runIrrigationDemo, pauseDemo, resumeDemo]);

  const toggleDemoSound = useCallback(() => {
    const nextEnabled = voice.toggleSound();
    if (!demoActiveRef.current) return;

    const idx = Math.max(0, stageIndexRef.current);
    const cue = NARRATION_CUES[idx];

    if (!nextEnabled) {
      // Sound turned OFF: keep visual demo running smoothly via fallback timer
      if (!demoPausedRef.current) {
        scheduleFallbackTick(idx);
      }
    } else {
      // Sound turned ON: if paused, do NOT unexpectedly start speech; if running, speak coherently from current stage
      if (!demoPausedRef.current && cue) {
        voice.speakContinuousFrom(cue.startChar, {
          onCueBoundary: (cueIdx) => {
            if (!demoActiveRef.current || demoPausedRef.current) return;
            if (cueIdx > stageIndexRef.current) {
              applyVisualStage(cueIdx);
            }
          },
          onComplete: () => {
            if (demoActiveRef.current && !demoPausedRef.current) {
              completeDemo();
            }
          },
        });
      }
    }
  }, [voice, applyVisualStage, completeDemo, scheduleFallbackTick]);

  const setSoilMoisture = useCallback((value) => {
    setSimState((prev) =>
      applyControl({
        ...prev,
        soilMoisture: clamp(Number(value), 0, 100),
      })
    );
  }, []);

  const adjustSoilMoisture = useCallback((delta) => {
    setSimState((prev) =>
      applyControl({
        ...prev,
        soilMoisture: clamp(Number((prev.soilMoisture + delta).toFixed(1)), 0, 100),
      })
    );
  }, []);

  const setTemperature = useCallback((value) => {
    setSimState((prev) => ({
      ...prev,
      temperature: clamp(Number(value), 10, 50),
    }));
  }, []);

  const setHumidity = useCallback((value) => {
    setSimState((prev) => ({
      ...prev,
      humidity: clamp(Number(value), 0, 100),
    }));
  }, []);

  const setTankLevel = useCallback((value) => {
    setSimState((prev) =>
      applyControl({
        ...prev,
        tankLevel: clamp(Number(value), 0, 100),
      })
    );
  }, []);

  const setStartThreshold = useCallback((value) => {
    setSimState((prev) => {
      const { startThreshold, stopThreshold } = normalizeThresholds(
        Number(value),
        prev.stopThreshold,
        'start'
      );
      return applyControl({
        ...prev,
        startThreshold,
        stopThreshold,
      });
    });
  }, []);

  const setStopThreshold = useCallback((value) => {
    setSimState((prev) => {
      const { startThreshold, stopThreshold } = normalizeThresholds(
        prev.startThreshold,
        Number(value),
        'stop'
      );
      return applyControl({
        ...prev,
        startThreshold,
        stopThreshold,
      });
    });
  }, []);

  const setMode = useCallback((mode) => {
    setSimState((prev) =>
      applyControl({
        ...prev,
        mode,
        manualPumpRequest: mode === 'manual' ? prev.pumpOn : false,
      })
    );
  }, []);

  const startManualPump = useCallback(() => {
    setSimState((prev) =>
      applyControl({
        ...prev,
        mode: 'manual',
        manualPumpRequest: true,
      })
    );
  }, []);

  const stopManualPump = useCallback(() => {
    setSimState((prev) =>
      applyControl({
        ...prev,
        mode: 'manual',
        manualPumpRequest: false,
      })
    );
  }, []);

  const togglePause = useCallback(() => {
    setSimState((prev) => ({
      ...prev,
      paused: !prev.paused,
    }));
  }, []);

  const applyScenario = useCallback(
    (scenario) => {
      cancelDemo();
      setSimState((prev) => {
        switch (scenario) {
          case 'dry_soil':
            return applyControl({
              ...prev,
              mode: 'automatic',
              soilMoisture: 20,
              tankLevel: 85,
              paused: false,
            });
          case 'normal_soil':
            return applyControl({
              ...prev,
              mode: 'automatic',
              soilMoisture: 40,
              paused: false,
            });
          case 'wet_soil':
            return applyControl({
              ...prev,
              mode: 'automatic',
              soilMoisture: 65,
              paused: false,
            });
          case 'empty_tank':
            return applyControl({
              ...prev,
              tankLevel: 0,
              paused: false,
            });
          case 'low_water':
            return applyControl({
              ...prev,
              mode: 'automatic',
              soilMoisture: 25,
              tankLevel: 15,
              paused: false,
            });
          case 'normal':
          case 'reset':
          default: {
            const resetState = applyControl({
              ...DEFAULT_SIMULATION_STATE,
            });
            if (scenario === 'reset') {
              setHistory([
                {
                  time: formatTimestamp(new Date()),
                  soilMoisture: resetState.soilMoisture,
                  temperature: resetState.temperature,
                  humidity: resetState.humidity,
                  tankLevel: resetState.tankLevel,
                },
              ]);
            }
            return resetState;
          }
        }
      });
    },
    [cancelDemo]
  );

  const controlStatus = evaluateIrrigationControl({
    soilMoisture: simState.soilMoisture,
    tankLevel: simState.tankLevel,
    startThreshold: simState.startThreshold,
    stopThreshold: simState.stopThreshold,
    mode: simState.mode,
    currentPumpOn: simState.pumpOn,
    manualPumpRequest: simState.manualPumpRequest,
  });

  return {
    simState,
    demoState,
    simMeta,
    voice,
    history,
    statusMessage: controlStatus.statusMessage,
    actions: {
      setSoilMoisture,
      adjustSoilMoisture,
      setTemperature,
      setHumidity,
      setTankLevel,
      setStartThreshold,
      setStopThreshold,
      setMode,
      startManualPump,
      stopManualPump,
      togglePause,
      applyScenario,
      runIrrigationDemo,
      pauseDemo,
      resumeDemo,
      toggleDemoPlayPause,
      toggleDemoSound,
      cancelDemo,
    },
  };
}
