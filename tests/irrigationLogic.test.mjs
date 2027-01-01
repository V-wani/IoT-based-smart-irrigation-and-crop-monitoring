import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateIrrigationControl,
  normalizeThresholds,
  stepSimulationState,
} from '../src/utils/irrigationLogic.js';
import { DEFAULT_SIMULATION_STATE } from '../src/data/projectConfig.js';

test('Test 1: Dry soil (20% moisture, 85% tank) turns pump ON in automatic mode', () => {
  const res = evaluateIrrigationControl({
    soilMoisture: 20,
    tankLevel: 85,
    startThreshold: 35,
    stopThreshold: 45,
    mode: 'automatic',
    currentPumpOn: false,
    manualPumpRequest: false,
  });
  assert.equal(res.pumpOn, true);
  assert.equal(res.relayOn, true);
  assert.equal(res.tankEmptyWarning, false);
});

test('Test 2: Wet soil (65% moisture) keeps pump OFF in automatic mode', () => {
  const res = evaluateIrrigationControl({
    soilMoisture: 65,
    tankLevel: 85,
    startThreshold: 35,
    stopThreshold: 45,
    mode: 'automatic',
    currentPumpOn: true,
    manualPumpRequest: false,
  });
  assert.equal(res.pumpOn, false);
  assert.equal(res.relayOn, false);
});

test('Test 3: Empty tank (0%) immediately turns pump OFF in automatic and manual modes', () => {
  const autoRes = evaluateIrrigationControl({
    soilMoisture: 15,
    tankLevel: 0,
    startThreshold: 35,
    stopThreshold: 45,
    mode: 'automatic',
    currentPumpOn: true,
    manualPumpRequest: false,
  });
  assert.equal(autoRes.pumpOn, false);
  assert.equal(autoRes.relayOn, false);
  assert.equal(autoRes.tankEmptyWarning, true);

  const manualRes = evaluateIrrigationControl({
    soilMoisture: 15,
    tankLevel: 0,
    startThreshold: 35,
    stopThreshold: 45,
    mode: 'manual',
    currentPumpOn: true,
    manualPumpRequest: true,
  });
  assert.equal(manualRes.pumpOn, false);
  assert.equal(manualRes.relayOn, false);
  assert.equal(manualRes.tankEmptyWarning, true);
});

test('Test 4 & 5: Manual mode start and stop with available tank', () => {
  const startRes = evaluateIrrigationControl({
    soilMoisture: 55,
    tankLevel: 80,
    startThreshold: 35,
    stopThreshold: 45,
    mode: 'manual',
    currentPumpOn: false,
    manualPumpRequest: true,
  });
  assert.equal(startRes.pumpOn, true);
  assert.equal(startRes.relayOn, true);

  const stopRes = evaluateIrrigationControl({
    soilMoisture: 55,
    tankLevel: 80,
    startThreshold: 35,
    stopThreshold: 45,
    mode: 'manual',
    currentPumpOn: true,
    manualPumpRequest: false,
  });
  assert.equal(stopRes.pumpOn, false);
  assert.equal(stopRes.relayOn, false);
});

test('Test 6 & Hysteresis: Pump stays ON between 35% and 45%, stops at >= 45%', () => {
  const risingMid = evaluateIrrigationControl({
    soilMoisture: 40,
    tankLevel: 80,
    startThreshold: 35,
    stopThreshold: 45,
    mode: 'automatic',
    currentPumpOn: true,
    manualPumpRequest: false,
  });
  assert.equal(risingMid.pumpOn, true);

  const fallingMid = evaluateIrrigationControl({
    soilMoisture: 40,
    tankLevel: 80,
    startThreshold: 35,
    stopThreshold: 45,
    mode: 'automatic',
    currentPumpOn: false,
    manualPumpRequest: false,
  });
  assert.equal(fallingMid.pumpOn, false);

  const atStop = evaluateIrrigationControl({
    soilMoisture: 45,
    tankLevel: 80,
    startThreshold: 35,
    stopThreshold: 45,
    mode: 'automatic',
    currentPumpOn: true,
    manualPumpRequest: false,
  });
  assert.equal(atStop.pumpOn, false);
});

test('Simulation step increases soil moisture, decreases tank level, and respects pause', () => {
  const next = stepSimulationState(DEFAULT_SIMULATION_STATE, 1);
  assert.ok(next.soilMoisture > DEFAULT_SIMULATION_STATE.soilMoisture);
  assert.ok(next.tankLevel < DEFAULT_SIMULATION_STATE.tankLevel);

  const paused = stepSimulationState({ ...DEFAULT_SIMULATION_STATE, paused: true }, 1);
  assert.equal(paused.soilMoisture, DEFAULT_SIMULATION_STATE.soilMoisture);
  assert.equal(paused.tankLevel, DEFAULT_SIMULATION_STATE.tankLevel);
});

test('Threshold normalization enforces stopThreshold > startThreshold', () => {
  const res = normalizeThresholds(55, 50, 'start');
  assert.ok(res.stopThreshold > res.startThreshold);
});
