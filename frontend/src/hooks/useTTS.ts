'use client';

import { useState, useCallback, useEffect, useRef } from 'react';

interface UseTTSOptions {
  rate?: number;
  lang?: string;
}

interface UseTTSReturn {
  speak: (text: string) => void;
  stop: () => void;
  speaking: boolean;
  supported: boolean;
  setRate: (rate: number) => void;
  rate: number;
}

/**
 * React Hook for Text-to-Speech using Web Speech API
 * 
 * @example
 * ```tsx
 * const { speak, stop, speaking, supported } = useTTS({ rate: 1.0, lang: 'de-DE' });
 * 
 * <button onClick={() => speak('Hallo Welt!')}>
 *   {speaking ? 'Stopp' : 'Vorlesen'}
 * </button>
 * ```
 */
export function useTTS(options: UseTTSOptions = {}): UseTTSReturn {
  const { rate: initialRate = 1.0, lang = 'de-DE' } = options;

  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const [rate, setRateState] = useState(initialRate);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Check for browser support
  useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!supported || !text.trim()) return;

      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate;

      // Get German voice if available
      const voices = window.speechSynthesis.getVoices();
      const germanVoice = voices.find(
        (v) => v.lang.startsWith('de') || v.lang === 'de-DE'
      );
      if (germanVoice) {
        utterance.voice = germanVoice;
      }

      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    },
    [supported, lang, rate]
  );

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  const setRate = useCallback((newRate: number) => {
    const clampedRate = Math.max(0.5, Math.min(2.0, newRate));
    setRateState(clampedRate);
  }, []);

  return {
    speak,
    stop,
    speaking,
    supported,
    setRate,
    rate,
  };
}

export default useTTS;
