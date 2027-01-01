import { useCallback, useEffect, useRef, useState } from 'react';

export const NARRATION_SEGMENTS = [
  {
    id: 'intro',
    stageTitle: 'INTRODUCTION',
    highlight: null,
    signalStep: null,
    text: 'Welcome to AquaGrow, an IoT-based smart irrigation and crop monitoring system. This project demonstrates how sensors and automated control can help manage agricultural water usage.',
  },
  {
    id: 'step1',
    stageTitle: 'STEP 1 – SOIL MOISTURE',
    highlight: 'soil_sensor',
    signalStep: null,
    text: 'The soil moisture sensor continuously monitors the moisture condition of the agricultural soil. In our current demonstration, the soil moisture level is twenty percent, which indicates that irrigation is required.',
  },
  {
    id: 'step2',
    stageTitle: 'STEP 2 – ENVIRONMENTAL MONITORING',
    highlight: 'dht22',
    signalStep: null,
    text: 'The DHT22 sensor measures the surrounding temperature and relative humidity. These environmental readings are provided to the ESP32 controller for monitoring.',
  },
  {
    id: 'step3',
    stageTitle: 'STEP 3 – ESP32 PROCESSING',
    highlight: 'esp32',
    signalStep: 'sensor_to_esp32',
    text: 'The ESP32 microcontroller receives the sensor readings and compares the soil moisture value with the configured irrigation thresholds. Our starting threshold is thirty-five percent.',
  },
  {
    id: 'step4',
    stageTitle: 'STEP 4 – RELAY ACTIVATION',
    highlight: 'relay',
    signalStep: 'esp32_to_relay',
    text: 'Since the soil moisture is below the starting threshold and water is available, the ESP32 sends a control signal to the relay module.',
  },
  {
    id: 'step5',
    stageTitle: 'STEP 5 – WATER PUMP',
    highlight: 'water_pump',
    signalStep: null,
    text: 'The relay activates the water pump. Water is now supplied from the storage tank to the agricultural field.',
  },
  {
    id: 'step6',
    stageTitle: 'STEP 6 – DRIP IRRIGATION',
    highlight: 'drip_system',
    signalStep: null,
    text: 'Water travels through the main pipeline and is distributed across the crop rows using drip irrigation lines. This helps deliver water near the plant roots.',
  },
  {
    id: 'step7',
    stageTitle: 'STEP 7 – MOISTURE INCREASE',
    highlight: 'crops',
    signalStep: null,
    text: 'As irrigation continues, soil moisture gradually increases while the water level in the storage tank decreases.',
  },
  {
    id: 'step8',
    stageTitle: 'STEP 8 – AUTOMATIC STOP',
    highlight: 'soil_sensor',
    signalStep: null,
    text: 'When soil moisture reaches forty-five percent, the controller switches OFF the relay and water pump. This difference between the starting and stopping thresholds prevents unnecessary repeated switching.',
  },
  {
    id: 'step9',
    stageTitle: 'STEP 9 – SAFETY',
    highlight: 'water_tank',
    signalStep: null,
    text: 'The system also includes tank-empty protection. If the available water level reaches zero, the pump is stopped immediately, even when manual control is selected.',
  },
  {
    id: 'conclusion',
    stageTitle: 'CONCLUSION',
    highlight: null,
    signalStep: null,
    text: 'This completes the AquaGrow irrigation demonstration. The project combines environmental monitoring, automated irrigation, water distribution and safety control in one integrated IoT-based system.',
  },
];

export function useVoiceNarration() {
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceStatus, setVoiceStatus] = useState(isSupported ? 'idle' : 'unsupported'); // 'idle' | 'speaking' | 'paused' | 'muted' | 'unsupported'
  const [currentSubtitle, setCurrentSubtitle] = useState('');
  const utteranceRef = useRef(null);

  const stopSpeech = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setVoiceStatus((prev) => (prev === 'unsupported' ? 'unsupported' : soundEnabled ? 'idle' : 'muted'));
  }, [isSupported, soundEnabled]);

  const speakText = useCallback(
    (text, onEnd) => {
      setCurrentSubtitle(text || '');
      if (!isSupported || !soundEnabled || !text) {
        if (!soundEnabled && isSupported) {
          setVoiceStatus('muted');
        }
        return false;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.98;
      utterance.pitch = 1.0;

      // Prefer a clear English voice if available
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang.startsWith('en') && v.name.includes('Natural')) ||
        voices.find((v) => v.lang.startsWith('en-US')) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferred) utterance.voice = preferred;

      utterance.onstart = () => setVoiceStatus('speaking');
      utterance.onpause = () => setVoiceStatus('paused');
      utterance.onresume = () => setVoiceStatus('speaking');
      utterance.onend = () => {
        setVoiceStatus('idle');
        onEnd?.();
      };
      utterance.onerror = () => {
        setVoiceStatus('idle');
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      return true;
    },
    [isSupported, soundEnabled]
  );

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (!next && isSupported) {
        window.speechSynthesis.cancel();
        setVoiceStatus('muted');
      } else if (next && isSupported) {
        setVoiceStatus('idle');
      }
      return next;
    });
  }, [isSupported]);

  const pauseVoice = useCallback(() => {
    if (!isSupported) return;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setVoiceStatus('paused');
    }
  }, [isSupported]);

  const resumeVoice = useCallback(() => {
    if (!isSupported) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setVoiceStatus('speaking');
    }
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
    speakText,
    stopSpeech,
    toggleSound,
    pauseVoice,
    resumeVoice,
  };
}
