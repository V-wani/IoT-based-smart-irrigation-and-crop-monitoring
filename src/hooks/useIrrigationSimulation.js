import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_SIMULATION_STATE } from '../data/projectConfig';
import {
  clamp,
  evaluateIrrigationControl,
  normalizeThresholds,
  stepSimulationState,
} from '../utils/irrigationLogic';
import { NARRATION_SEGMENTS, useVoiceNarration } from './useVoiceNarration';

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
  stage: 0,
  totalStages: NARRATION_SEGMENTS.length,
  stageTitle: '',
  message: '',
  highlightedComponent: null,
  signalStep: null,
  completed: false,
  finalReadings: null,
};

export function useIrrigationSimulation() {
  const [simState, setSimState] = useState(() => applyControl(DEFAULT_SIMULATION_STATE));
  const [demoState, setDemoState] = useState(INITIAL_DEMO_STATE);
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
  const demoTimerRef = useRef(null);
  const demoActiveRef = useRef(false);

  const clearDemoTimer = useCallback(() => {
    if (demoTimerRef.current) {
      clearTimeout(demoTimerRef.current);
      demoTimerRef.current = null;
    }
  }, []);

  const cancelDemo = useCallback(() => {
    demoActiveRef.current = false;
    clearDemoTimer();
    voice.stopSpeech();
    voice.setCurrentSubtitle('');
    setDemoState(INITIAL_DEMO_STATE);
  }, [clearDemoTimer, voice]);

  useEffect(() => {
    return () => {
      demoActiveRef.current = false;
      clearDemoTimer();
    };
  }, [clearDemoTimer]);

  // Simulation tick every 1 second
  useEffect(() => {
    const interval = setInterval(() => {
      setSimState((prev) => {
        if (prev.paused) return prev;
        const next = stepSimulationState(prev, 1);

        setHistory((prevHist) => {
          const point = {
            time: formatTimestamp(new Date()),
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

  const runSegment = useCallback(
    (index) => {
      if (!demoActiveRef.current) return;

      if (index >= NARRATION_SEGMENTS.length) {
        demoActiveRef.current = false;
        setSimState((prev) => {
          const finalized = applyControl({
            ...prev,
            soilMoisture: Math.max(prev.soilMoisture, prev.stopThreshold),
            paused: false,
          });
          setDemoState({
            active: false,
            stage: NARRATION_SEGMENTS.length,
            totalStages: NARRATION_SEGMENTS.length,
            stageTitle: 'DEMONSTRATION COMPLETE',
            message: 'Complete AquaGrow irrigation sequence finished successfully.',
            highlightedComponent: null,
            signalStep: null,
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
        return;
      }

      const seg = NARRATION_SEGMENTS[index];

      // Apply state transitions synchronized with each narration segment
      if (seg.id === 'intro') {
        setSimState((prev) =>
          applyControl({
            ...prev,
            mode: 'automatic',
            soilMoisture: 20,
            tankLevel: Math.max(prev.tankLevel, 85),
            startThreshold: 35,
            stopThreshold: 45,
            paused: true,
          })
        );
      } else if (seg.id === 'step7') {
        // Start real moisture climb & tank decrease during Step 7
        setSimState((prev) => ({
          ...prev,
          paused: false,
        }));
      } else if (seg.id === 'step8') {
        // Ensure moisture reaches 45% stop threshold so pump & relay switch OFF
        setSimState((prev) =>
          applyControl({
            ...prev,
            soilMoisture: Math.max(prev.soilMoisture, prev.stopThreshold),
            paused: false,
          })
        );
      }

      setDemoState({
        active: true,
        stage: index + 1,
        totalStages: NARRATION_SEGMENTS.length,
        stageTitle: seg.stageTitle,
        message: seg.text,
        highlightedComponent: seg.highlight,
        signalStep: seg.signalStep,
        completed: false,
        finalReadings: null,
      });

      const advanceNext = () => {
        if (!demoActiveRef.current) return;
        // For Step 7 (moisture increase), let water flow visibly for at least a few seconds
        const extraDelay = seg.id === 'step7' ? 1800 : 350;
        demoTimerRef.current = setTimeout(() => {
          runSegment(index + 1);
        }, extraDelay);
      };

      const spoke = voice.speakText(seg.text, advanceNext);
      if (!spoke) {
        // Visual-only fallback timing when sound is muted or SpeechSynthesis unsupported
        const fallbackMs = seg.id === 'step7' ? 6500 : 3400;
        demoTimerRef.current = setTimeout(() => {
          runSegment(index + 1);
        }, fallbackMs);
      }
    },
    [voice]
  );

  const runIrrigationDemo = useCallback(() => {
    clearDemoTimer();
    voice.stopSpeech();
    demoActiveRef.current = true;
    runSegment(0);
  }, [clearDemoTimer, voice, runSegment]);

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
      cancelDemo,
    },
  };
}
