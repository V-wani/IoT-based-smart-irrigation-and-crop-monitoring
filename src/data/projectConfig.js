export const DEFAULT_SIMULATION_STATE = {
  soilMoisture: 25,
  temperature: 28,
  humidity: 60,
  tankLevel: 85,
  startThreshold: 35,
  stopThreshold: 45,
  mode: 'automatic', // 'automatic' | 'manual'
  pumpOn: true,
  relayOn: true,
  manualPumpRequest: false,
  paused: false,
  tankEmptyWarning: false,
};

export const TEAM_MEMBERS = [
  { name: 'Rahul Kumar', rollNumber: 'CO3306', role: 'Sensor Integration & Simulation', initials: 'RK' },
  { name: 'Piyush Raorane', rollNumber: 'CO3308', role: '3D Visualization & UI Design', initials: 'PR' },
  { name: 'Piyush Soni', rollNumber: 'CO3335', role: 'Dashboard & Data Analytics', initials: 'PS' },
  { name: 'Vaibhav Wani', rollNumber: 'CO3352', role: 'IoT Architecture & Control Logic', initials: 'VW' },
  { name: 'Vedant Bhele', rollNumber: 'CO3373', role: 'Testing & Patent Documentation', initials: 'VB' },
];

export const PATENT_PROJECT_INFO = {
  projectTitle: 'AquaGrow – IoT-Based Smart Irrigation and Crop Monitoring System',
  titleOfInvention: 'IoT-Based Smart Irrigation and Crop Monitoring System',
  fieldOfInvention:
    'Agricultural automation, embedded control systems, sensor-based irrigation and IoT monitoring.',
  abstract:
    'AquaGrow is an intelligent, sensor-driven agricultural automation prototype that continuously monitors root-zone soil moisture, ambient temperature, relative air humidity, and reservoir water availability. Using an ESP32 microcontroller with dual-threshold hysteresis control and a relay-actuated water pump, the system delivers water precisely through drip irrigation lines only when soil moisture drops below the configured start threshold and halts automatically once the stop threshold is reached—eliminating over-irrigation, preventing dry-run pump damage via tank-empty protection, and streaming real-time telemetry to a live monitoring dashboard.',
  coreInnovation:
    'A sensor-driven irrigation control system that uses separate moisture start and stop thresholds, environmental monitoring and tank-empty protection to automate water distribution.',
  academicNote:
    'Academic Prototype Notice: This project is an academic prototype developed for coursework under "Patent Law for Engineers and Scientists" and is not a granted or filed patent.',
};

export const FOOTER_INFO = {
  title: 'AquaGrow – Smart Irrigation and Crop Monitoring System',
  subject: 'Patent Law for Engineers and Scientists',
  department: 'Department of Computer Engineering',
  college: 'Zeal College of Engineering and Research',
  academicYear: '2026–27',
  disclaimer:
    'This website demonstrates a simulated IoT prototype. Sensor readings and pump operations are generated digitally and are not connected to physical hardware.',
};

export const COMPONENT_INFO = {
  esp32: {
    id: 'esp32',
    name: 'ESP32 Controller',
    shortName: 'ESP32',
    category: 'Microcontroller Unit',
    purpose: 'Central processing unit with built-in Wi-Fi/BLE for reading sensors and executing irrigation control logic.',
    ioRelationship: 'Inputs: Soil Moisture & DHT22 signals → Outputs: Relay GPIO control & Live Dashboard telemetry.',
    technicalExplanation:
      'Samples analog/digital sensor channels, evaluates the 35% start / 45% stop hysteresis state machine, enforces the 0% tank-empty safety interlock, and drives the relay GPIO pin.',
  },
  relay: {
    id: 'relay',
    name: '5V Relay Module',
    shortName: 'RELAY',
    category: 'Electromechanical Switch',
    purpose: 'Isolates and switches high-current pump power using a low-voltage digital GPIO signal from the ESP32.',
    ioRelationship: 'Input: 3.3V/5V GPIO signal from ESP32 → Output: Switched DC power circuit to Water Pump.',
    technicalExplanation:
      'Uses an opto-isolated coil and mechanical Normally-Open (NO) contact so the low-power ESP32 safely actuates the higher-current DC water pump without electrical back-EMF risk.',
  },
  water_pump: {
    id: 'water_pump',
    name: 'DC Water Pump',
    shortName: 'WATER PUMP',
    category: 'Actuator',
    purpose: 'Draws water from the storage tank and pressurizes it into the drip irrigation manifold.',
    ioRelationship: 'Inputs: Switched DC power from Relay + Water from Tank → Output: Pressurized flow to Drip Irrigation.',
    technicalExplanation:
      'Centrifugal impeller motor energized only when the relay closes. Automatically de-energizes when soil reaches the stop threshold or tank level hits 0%.',
  },
  water_tank: {
    id: 'water_tank',
    name: 'Water Storage Tank',
    shortName: 'WATER TANK',
    category: 'Reservoir & Level Monitor',
    purpose: 'Stores irrigation water and provides real-time volume feedback for dry-run protection.',
    ioRelationship: 'Input: Reservoir fill level (%) → Outputs: Water supply to Pump & Empty-tank interlock status.',
    technicalExplanation:
      'Feeds the suction inlet of the water pump. When simulated volume drops to 0%, the safety interlock locks the pump OFF in both Automatic and Manual modes.',
  },
  soil_sensor: {
    id: 'soil_sensor',
    name: 'Soil Moisture Sensor',
    shortName: 'SOIL SENSOR',
    category: 'Capacitive Root-Zone Probe',
    purpose: 'Measures volumetric water content in the root zone of the crop bed.',
    ioRelationship: 'Input: Root-zone soil dielectric moisture → Output: Analog/percentage reading (0–100%) to ESP32.',
    technicalExplanation:
      'Two corrosion-resistant probes embedded in Crop Row 2 measure soil conductivity/capacitance and feed the primary feedback variable to the ESP32 hysteresis controller.',
  },
  dht22: {
    id: 'dht22',
    name: 'DHT22 – Temperature & Humidity',
    shortName: 'DHT22',
    category: 'Environmental Sensor',
    purpose: 'Measures ambient air temperature (°C) and relative humidity (%).',
    ioRelationship: 'Input: Ambient farm microclimate → Output: Digital temperature & humidity telemetry to ESP32.',
    technicalExplanation:
      'Combines a capacitive humidity element and a thermistor to monitor crop microclimate conditions and track natural evaporation demand.',
  },
  drip_system: {
    id: 'drip_system',
    name: 'Drip Irrigation System',
    shortName: 'DRIP IRRIGATION',
    category: 'Water Distribution Network',
    purpose: 'Delivers water slowly and directly to the plant roots via main supply and lateral emitter pipes.',
    ioRelationship: 'Input: Pressurized water from Pump → Output: Targeted root-zone droplets across 4 crop rows.',
    technicalExplanation:
      'Consists of a main supply line, distribution manifold, 4 lateral pipes, and 24 precision emitters that minimize evaporation and runoff.',
  },
  crops: {
    id: 'crops',
    name: 'Crop Rows (4 Beds)',
    shortName: 'CROP ROWS',
    category: 'Agricultural Canopy',
    purpose: 'Represents cultivated crops receiving targeted root-zone irrigation.',
    ioRelationship: 'Input: Root-zone soil moisture & microclimate → Output: Healthy crop growth & transpiration.',
    technicalExplanation:
      '24 individual 3D plants arranged across 4 raised soil beds. Plant vitality and soil hydration respond dynamically to active irrigation cycles.',
  },
  farm_land: {
    id: 'farm_land',
    name: 'Elevated Agricultural Bed',
    shortName: 'FARM BED',
    category: 'Cultivation Platform',
    purpose: 'Structured raised soil bed with four parallel rows for organized drip cultivation.',
    ioRelationship: 'Input: Drip emitter water → Output: Retained root-zone moisture for crops.',
    technicalExplanation:
      'Material color interpolates smoothly between light dry loam and dark saturated soil as moisture varies from 0% to 100%.',
  },
};
