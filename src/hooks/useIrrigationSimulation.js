import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_SIMULATION_STATE } from '../data/projectConfig';
import {
  clamp,
  evaluateIrrigationControl,
  normalizeThresholds,
  stepSimulationState,
} from '../utils/irrigationLogic';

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
  stageTitle: '',
  message: '',
  highlightedComponent: null,
  signalStep: null, // 'sensor_to_esp32' | 'esp32_to_relay' | null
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

  const demoTimersRef = useRef([]);

  const clearDemoTimers = useCallback(() => {
    demoTimersRef.current.forEach((id) => clearTimeout(id));
    demoTimersRef.current = [];
  }, []);

  const cancelDemo = useCallback(() => {
    clearDemoTimers();
    setDemoState(INITIAL_DEMO_STATE);
  }, [clearDemoTimers]);

  // Cleanup on unmount
  useEffect(() => () => clearDemoTimers(), [clearDemoTimers]);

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

  // Watch Stage 5 -> Stage 6 -> Stage 7 transition during active demo using real control logic
  useEffect(() => {
    if (!demoState.active || demoState.stage !== 5) return;

    if (simState.soilMoisture >= simState.stopThreshold || !simState.pumpOn) {
      setDemoState({
        active: true,
        stage: 6,
        stageTitle: 'STAGE 6 – MOISTURE TARGET REACHED',
        message: 'Target Moisture Reached – Irrigation Stopped. Pump and relay switched OFF.',
        highlightedComponent: 'soil_sensor',
        signalStep: null,
        completed: false,
        finalReadings: null,
      });

      const t7 = setTimeout(() => {
        setDemoState({
          active: false,
          stage: 7,
          stageTitle: 'STAGE 7 – DEMONSTRATION COMPLETE',
          message: 'Complete closed-loop irrigation cycle verified successfully.',
          highlightedComponent: null,
          signalStep: null,
          completed: true,
          finalReadings: {
            soilMoisture: simState.soilMoisture,
            tankLevel: simState.tankLevel,
            temperature: simState.temperature,
            humidity: simState.humidity,
          },
        });
      }, 2000);

      demoTimersRef.current.push(t7);
    }
  }, [
    demoState.active,
    demoState.stage,
    simState.soilMoisture,
    simState.stopThreshold,
    simState.pumpOn,
    simState.tankLevel,
    simState.temperature,
    simState.humidity,
  ]);

  const runIrrigationDemo = useCallback(() => {
    clearDemoTimers();

    // Stage 1: Set moisture to 20% in automatic mode (real logic evaluates pump ON,
    // while we stage the visual highlight progression cleanly)
    setSimState((prev) =>
      applyControl({
        ...prev,
        mode: 'automatic',
        soilMoisture: 20,
        tankLevel: Math.max(prev.tankLevel, 85),
        startThreshold: 35,
        stopThreshold: 45,
        paused: true, // Pause auto-stepping briefly during Stages 1-4 so each stage is clearly visible
      })
    );

    setDemoState({
      active: true,
      stage: 1,
      stageTitle: 'STAGE 1 – DRY SOIL DETECTED',
      message: 'Soil moisture (20%) is below the 35% start threshold.',
      highlightedComponent: 'soil_sensor',
      signalStep: null,
      completed: false,
      finalReadings: null,
    });

    const t2 = setTimeout(() => {
      setDemoState({
        active: true,
        stage: 2,
        stageTitle: 'STAGE 2 – ESP32 PROCESSING',
        message: 'Processing Sensor Data — ESP32 evaluating hysteresis thresholds.',
        highlightedComponent: 'esp32',
        signalStep: 'sensor_to_esp32',
        completed: false,
        finalReadings: null,
      });
    }, 1800);

    const t3 = setTimeout(() => {
      setDemoState({
        active: true,
        stage: 3,
        stageTitle: 'STAGE 3 – RELAY ACTIVATION',
        message: 'ESP32 energizes the 5V Relay Module (Relay status: ON).',
        highlightedComponent: 'relay',
        signalStep: 'esp32_to_relay',
        completed: false,
        finalReadings: null,
      });
    }, 3600);

    const t4 = setTimeout(() => {
      setDemoState({
        active: true,
        stage: 4,
        stageTitle: 'STAGE 4 – WATER PUMP ACTIVATION',
        message: 'Water Pump ON — pressurizing water from storage tank.',
        highlightedComponent: 'water_pump',
        signalStep: null,
        completed: false,
        finalReadings: null,
      });
    }, 5200);

    const t5 = setTimeout(() => {
      // Resume real simulation loop so moisture climbs to 45% and tank drops naturally
      setSimState((prev) => ({
        ...prev,
        paused: false,
      }));
      setDemoState({
        active: true,
        stage: 5,
        stageTitle: 'STAGE 5 – WATER DISTRIBUTION',
        message: 'Distributing water via drip lines until soil reaches 45% target...',
        highlightedComponent: 'drip_system',
        signalStep: null,
        completed: false,
        finalReadings: null,
      });
    }, 6800);

    demoTimersRef.current = [t2, t3, t4, t5];
  }, [clearDemoTimers]);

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
            // Moisture = 40%: preserves previous pump state via hysteresis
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
