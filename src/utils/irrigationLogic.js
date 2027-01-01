export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Ensures stopThreshold is always strictly greater than startThreshold.
 */
export function normalizeThresholds(nextStart, nextStop, changedField = 'start') {
  const start = clamp(Math.round(nextStart), 10, 60);
  const stop = clamp(Math.round(nextStop), 20, 80);

  if (stop > start) {
    return { startThreshold: start, stopThreshold: stop };
  }

  if (changedField === 'start') {
    const adjustedStop = clamp(start + 5, 20, 80);
    const adjustedStart = adjustedStop > start ? start : adjustedStop - 1;
    return { startThreshold: adjustedStart, stopThreshold: adjustedStop };
  }

  const adjustedStart = clamp(stop - 5, 10, 60);
  const adjustedStop = stop > adjustedStart ? stop : adjustedStart + 1;
  return { startThreshold: adjustedStart, stopThreshold: adjustedStop };
}

/**
 * Evaluates pump and relay state using hysteresis and tank-empty safety protection.
 *
 * Rules:
 * 1. Tank-empty protection (highest priority, both automatic and manual):
 *    IF tankLevel <= 0 -> pump OFF, relay OFF, tankEmptyWarning = true.
 * 2. Automatic mode (hysteresis):
 *    IF soilMoisture < startThreshold -> pump ON, relay ON.
 *    ELSE IF soilMoisture >= stopThreshold -> pump OFF, relay OFF.
 *    ELSE -> keep currentPumpOn (prevents chattering around a single threshold).
 * 3. Manual mode:
 *    Follows manualPumpRequest while tankLevel > 0.
 */
export function evaluateIrrigationControl({
  soilMoisture,
  tankLevel,
  startThreshold,
  stopThreshold,
  mode,
  currentPumpOn,
  manualPumpRequest,
}) {
  if (tankLevel <= 0) {
    return {
      pumpOn: false,
      relayOn: false,
      tankEmptyWarning: true,
      statusMessage: 'Water tank empty – irrigation stopped',
    };
  }

  if (mode === 'manual') {
    const pumpOn = Boolean(manualPumpRequest);
    return {
      pumpOn,
      relayOn: pumpOn,
      tankEmptyWarning: false,
      statusMessage: pumpOn ? 'Manual override: Pump active' : 'Manual mode: Pump standby',
    };
  }

  // Automatic hysteresis control
  let pumpOn = Boolean(currentPumpOn);
  if (soilMoisture < startThreshold) {
    pumpOn = true;
  } else if (soilMoisture >= stopThreshold) {
    pumpOn = false;
  }

  return {
    pumpOn,
    relayOn: pumpOn,
    tankEmptyWarning: false,
    statusMessage: pumpOn
      ? `Irrigating (target: ${stopThreshold}%)`
      : `Optimal / standby (starts below ${startThreshold}%)`,
  };
}

/**
 * Advances the simulated IoT environment by dtSeconds.
 */
export function stepSimulationState(prevState, dtSeconds = 1) {
  if (prevState.paused) {
    return prevState;
  }

  // Step 1: Evaluate control before applying flow
  const initialControl = evaluateIrrigationControl({
    soilMoisture: prevState.soilMoisture,
    tankLevel: prevState.tankLevel,
    startThreshold: prevState.startThreshold,
    stopThreshold: prevState.stopThreshold,
    mode: prevState.mode,
    currentPumpOn: prevState.pumpOn,
    manualPumpRequest: prevState.manualPumpRequest,
  });

  let nextMoisture = prevState.soilMoisture;
  let nextTank = prevState.tankLevel;

  if (initialControl.pumpOn && nextTank > 0) {
    // Active irrigation: soil moisture rises, tank level drops
    nextMoisture = clamp(Number((nextMoisture + 1.8 * dtSeconds).toFixed(1)), 0, 100);
    nextTank = clamp(Number((nextTank - 0.9 * dtSeconds).toFixed(1)), 0, 100);
  } else {
    // Gentle natural evaporation when idle, scaled slightly by temperature & dryness
    const evapRate = Math.max(0.03, (prevState.temperature - 15) * 0.004 * (1 - prevState.humidity / 150));
    nextMoisture = clamp(Number((nextMoisture - evapRate * dtSeconds).toFixed(1)), 0, 100);
  }

  // Step 2: Re-evaluate control after updating moisture and tank level
  const finalControl = evaluateIrrigationControl({
    soilMoisture: nextMoisture,
    tankLevel: nextTank,
    startThreshold: prevState.startThreshold,
    stopThreshold: prevState.stopThreshold,
    mode: prevState.mode,
    currentPumpOn: initialControl.pumpOn,
    manualPumpRequest: prevState.manualPumpRequest,
  });

  return {
    ...prevState,
    soilMoisture: nextMoisture,
    tankLevel: nextTank,
    pumpOn: finalControl.pumpOn,
    relayOn: finalControl.relayOn,
    tankEmptyWarning: finalControl.tankEmptyWarning,
    manualPumpRequest:
      prevState.mode === 'manual' && finalControl.tankEmptyWarning
        ? false
        : prevState.manualPumpRequest,
  };
}
