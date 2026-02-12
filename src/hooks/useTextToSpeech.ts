import { useEffect, useState, useCallback, useRef } from 'react';
import { VoiceSettings } from '@/types';

export function useTextToSpeech(settings: VoiceSettings) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const synthesis = useRef<SpeechSynthesis | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthesis.current = window.speechSynthesis;
      
      const updateVoices = () => {
        setVoices(window.speechSynthesis.getVoices());
      };

      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
      
      return () => {
        window.speechSynthesis.onvoiceschanged = null;
        if (synthesis.current) {
            synthesis.current.cancel();
        }
      };
    }
  }, []);

  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (!synthesis.current) return;

    // Cancel current speaking
    synthesis.current.cancel();

    if (!text) return;

    const u = new SpeechSynthesisUtterance(text);
    utterance.current = u;

    if (settings.voiceURI) {
      const voice = voices.find(v => v.voiceURI === settings.voiceURI);
      if (voice) u.voice = voice;
    }
    
    u.rate = settings.rate;
    u.pitch = settings.pitch;
    u.volume = settings.volume;

    u.onend = () => {
      if (onEnd) onEnd();
    };
    
    u.onerror = (e) => {
        // Handle error gracefully
        // event.error === 'interrupted' or 'canceled' are normal during navigation/pause
        if (e.error !== 'interrupted' && e.error !== 'canceled') {
            console.error("TTS Error:", e);
            if (onEnd) onEnd(); 
        }
    };

    synthesis.current.speak(u);
  }, [voices, settings]);

  const pause = useCallback(() => {
    if (synthesis.current) synthesis.current.pause();
  }, []);

  const resume = useCallback(() => {
    if (synthesis.current) synthesis.current.resume();
  }, []);

  const cancel = useCallback(() => {
    if (synthesis.current) synthesis.current.cancel();
  }, []);

  return { voices, speak, pause, resume, cancel };
}
