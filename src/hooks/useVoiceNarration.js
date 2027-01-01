import { useCallback, useEffect, useRef, useState } from 'react';

export const CONTINUOUS_SCRIPT = `Welcome to AquaGrow, an IoT-based smart irrigation and crop monitoring system designed to make agricultural irrigation more intelligent and efficient. In this demonstration, we will understand how different sensors, electronic components and an automated water distribution mechanism work together to monitor soil conditions and control irrigation.

First, let us look at the agricultural field. The soil moisture sensor is placed directly inside the soil to continuously monitor its moisture condition. In our current demonstration, the soil moisture level is twenty percent, which is below our configured starting threshold of thirty-five percent. This indicates that the soil requires irrigation.

Along with soil moisture monitoring, the DHT22 sensor measures the surrounding temperature and relative humidity. In this example, the temperature is twenty-eight degrees Celsius and the relative humidity is sixty percent. These environmental readings are also provided to the ESP32 microcontroller for monitoring.

Now, the ESP32 acts as the main control unit of the system. It receives the sensor readings and compares the current soil moisture level with the predefined irrigation thresholds. Since the moisture level is below thirty-five percent and sufficient water is available in the storage tank, the controller determines that irrigation is required.

As a result, the ESP32 sends a control signal to the relay module. The relay acts as an electronic switching mechanism and activates the water pump. You can now see the pump switching ON and water beginning to move from the storage tank into the main irrigation pipeline.

From here, water travels through the distribution pipes and reaches the individual crop rows through the drip irrigation lines. Instead of distributing water randomly across the entire field, this arrangement delivers water near the plant roots, helping make irrigation more controlled and efficient.

Meanwhile, the soil moisture level gradually increases as irrigation continues, and the water level in the storage tank gradually decreases. These changes are reflected in the monitoring dashboard so that the operating condition of the system can be observed continuously.

Now, when the soil moisture reaches the upper threshold of forty-five percent, the ESP32 automatically switches OFF the relay, which stops the water pump. The water flow also stops. Using separate starting and stopping thresholds creates a hysteresis-based control mechanism, preventing unnecessary repeated switching of the pump when moisture readings fluctuate around a single threshold.

The system also considers water availability as an important safety condition. If the storage tank becomes empty, the pump is immediately switched OFF, even when manual control is selected. This prevents the system from attempting irrigation without available water.

Finally, we can see that AquaGrow integrates soil moisture sensing, environmental monitoring, microcontroller-based decision making, relay-controlled pumping and drip irrigation into one connected agricultural automation system. The purpose is to demonstrate how sensor-based control can help manage irrigation more efficiently while reducing unnecessary manual intervention. This completes our AquaGrow smart irrigation and crop monitoring demonstration.`;

const RAW_CUES = [
  {
    id: 'stage1',
    stageNumber: 1,
    stageTitle: 'STAGE 1: INTRODUCTION',
    anchor: 'Welcome to AquaGrow,',
    highlight: null,
    signalStep: null,
    cameraFocus: 'overview',
  },
  {
    id: 'stage2',
    stageNumber: 2,
    stageTitle: 'STAGE 2: SOIL MOISTURE DETECTION',
    anchor: 'First, let us look at the agricultural field.',
    highlight: 'soil_sensor',
    signalStep: null,
    cameraFocus: 'soil_sensor',
  },
  {
    id: 'stage3',
    stageNumber: 3,
    stageTitle: 'STAGE 3: ENVIRONMENTAL MONITORING',
    anchor: 'Along with soil moisture monitoring,',
    highlight: 'dht22',
    signalStep: null,
    cameraFocus: 'dht22_esp32',
  },
  {
    id: 'stage4',
    stageNumber: 4,
    stageTitle: 'STAGE 4: ESP32 PROCESSING',
    anchor: 'Now, the ESP32 acts as the main control unit',
    highlight: 'esp32',
    signalStep: 'sensor_to_esp32',
    cameraFocus: 'dht22_esp32',
  },
  {
    id: 'stage5',
    stageNumber: 5,
    stageTitle: 'STAGE 5: RELAY ACTIVATION',
    anchor: 'As a result, the ESP32 sends a control signal',
    highlight: 'relay',
    signalStep: 'esp32_to_relay',
    cameraFocus: 'relay_pump',
  },
  {
    id: 'stage6',
    stageNumber: 6,
    stageTitle: 'STAGE 6: WATER PUMP ACTIVATION',
    anchor: 'You can now see the pump switching ON',
    highlight: 'water_pump',
    signalStep: null,
    cameraFocus: 'relay_pump',
  },
  {
    id: 'stage7',
    stageNumber: 7,
    stageTitle: 'STAGE 7: DRIP IRRIGATION',
    anchor: 'From here, water travels through the distribution pipes',
    highlight: 'drip_system',
    signalStep: null,
    cameraFocus: 'pipeline',
  },
  {
    id: 'stage8',
    stageNumber: 8,
    stageTitle: 'STAGE 8: SOIL MOISTURE INCREASE',
    anchor: 'Meanwhile, the soil moisture level gradually increases',
    highlight: 'crops',
    signalStep: null,
    cameraFocus: 'pipeline',
  },
  {
    id: 'stage9',
    stageNumber: 9,
    stageTitle: 'STAGE 9: AUTOMATIC SHUTDOWN',
    anchor: 'Now, when the soil moisture reaches the upper threshold',
    highlight: 'soil_sensor',
    signalStep: null,
    cameraFocus: 'soil_sensor',
  },
  {
    id: 'stage10',
    stageNumber: 10,
    stageTitle: 'STAGE 10: SAFETY EXPLANATION',
    anchor: 'The system also considers water availability',
    highlight: 'water_tank',
    signalStep: null,
    cameraFocus: 'water_tank',
  },
  {
    id: 'stage11',
    stageNumber: 11,
    stageTitle: 'STAGE 11: COMPLETION',
    anchor: 'Finally, we can see that AquaGrow integrates',
    highlight: null,
    signalStep: null,
    cameraFocus: 'overview',
  },
];

// Build exact character ranges and estimated durations (~15.5 chars/sec)
export const NARRATION_CUES = RAW_CUES.map((cue, idx) => {
  const startChar = CONTINUOUS_SCRIPT.indexOf(cue.anchor);
  const nextStart =
    idx < RAW_CUES.length - 1
      ? CONTINUOUS_SCRIPT.indexOf(RAW_CUES[idx + 1].anchor)
      : CONTINUOUS_SCRIPT.length;
  const endChar = nextStart;
  const text = CONTINUOUS_SCRIPT.slice(startChar, endChar).trim();
  const fallbackDurationMs = Math.max(3500, Math.round((text.length / 15.5) * 1000));
  return {
    ...cue,
    startChar,
    endChar,
    text,
    fallbackDurationMs,
  };
});

export function findCueIndexByChar(charIndex) {
  for (let i = NARRATION_CUES.length - 1; i >= 0; i--) {
    if (charIndex >= NARRATION_CUES[i].startChar) {
      return i;
    }
  }
  return 0;
}

export function useVoiceNarration() {
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  // Sound OFF by default until user enables it
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState(isSupported ? 'muted' : 'unsupported');
  const [currentSubtitle, setCurrentSubtitle] = useState('');

  const soundEnabledRef = useRef(false);
  const utteranceRef = useRef(null);
  const boundarySeenRef = useRef(false);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const stopSpeech = useCallback(() => {
    if (!isSupported) return;
    utteranceRef.current = null;
    boundarySeenRef.current = false;
    window.speechSynthesis.cancel();
    setVoiceStatus(soundEnabledRef.current ? 'idle' : 'muted');
  }, [isSupported]);

  const speakContinuousFrom = useCallback(
    (startChar = 0, { onCueBoundary, onComplete } = {}) => {
      if (!isSupported || !soundEnabledRef.current) {
        if (isSupported) setVoiceStatus('muted');
        return false;
      }

      const slice = CONTINUOUS_SCRIPT.slice(startChar);
      if (!slice.trim()) return false;

      window.speechSynthesis.cancel();
      boundarySeenRef.current = false;

      const utterance = new SpeechSynthesisUtterance(slice);
      utterance.lang = 'en-US';
      utterance.rate = 1.02;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang.startsWith('en') && v.name.includes('Natural')) ||
        voices.find((v) => v.lang.startsWith('en') && v.name.includes('Google')) ||
        voices.find((v) => v.lang.startsWith('en-US')) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferred) utterance.voice = preferred;

      utterance.onstart = () => {
        if (utteranceRef.current === utterance) {
          setVoiceStatus('speaking');
        }
      };

      utterance.onboundary = (event) => {
        if (utteranceRef.current !== utterance) return;
        if (typeof event.charIndex === 'number') {
          boundarySeenRef.current = true;
          const absChar = startChar + event.charIndex;
          const cueIdx = findCueIndexByChar(absChar);
          onCueBoundary?.(cueIdx);
        }
      };

      utterance.onpause = () => {
        if (utteranceRef.current === utterance) setVoiceStatus('paused');
      };

      utterance.onresume = () => {
        if (utteranceRef.current === utterance) setVoiceStatus('speaking');
      };

      utterance.onend = () => {
        if (utteranceRef.current === utterance) {
          utteranceRef.current = null;
          setVoiceStatus(soundEnabledRef.current ? 'idle' : 'muted');
          onComplete?.();
        }
      };

      utterance.onerror = () => {
        if (utteranceRef.current === utterance) {
          utteranceRef.current = null;
          setVoiceStatus(soundEnabledRef.current ? 'idle' : 'muted');
        }
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      return true;
    },
    [isSupported]
  );

  const pauseVoice = useCallback(() => {
    if (!isSupported) return;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setVoiceStatus('paused');
    }
  }, [isSupported]);

  const resumeVoice = useCallback(() => {
    if (!isSupported || !soundEnabledRef.current) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setVoiceStatus('speaking');
    }
  }, [isSupported]);

  const toggleSound = useCallback(() => {
    const next = !soundEnabledRef.current;
    soundEnabledRef.current = next;
    setSoundEnabled(next);

    if (!isSupported) return next;

    if (!next) {
      utteranceRef.current = null;
      boundarySeenRef.current = false;
      window.speechSynthesis.cancel();
      setVoiceStatus('muted');
    } else {
      setVoiceStatus('idle');
    }
    return next;
  }, [isSupported]);

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  return {
    isSupported,
    soundEnabled,
    voiceStatus,
    currentSubtitle,
    setCurrentSubtitle,
    boundarySeenRef,
    speakContinuousFrom,
    stopSpeech,
    toggleSound,
    pauseVoice,
    resumeVoice,
  };
}
