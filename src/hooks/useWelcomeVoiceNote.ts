"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const AUDIO_SRC = "/audio/welcome-dhamaalwadi.mp3";
const FALLBACK_TEXT = "अरे व्वा! Welcome to Dhamalwadi! काय राव, धमालवाडी मध्ये आपलं अगदी मनापासून स्वागत आहे!";

let globalAudio: HTMLAudioElement | null = null;

export function useWelcomeVoiceNote() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio element
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!globalAudio) {
      globalAudio = new Audio(AUDIO_SRC);
      globalAudio.preload = "auto";
    }
    audioRef.current = globalAudio;

    const onPlay = () => {
      setIsPlaying(true);
      setIsBlocked(false);
      setHasPlayed(true);
    };

    const onEnded = () => {
      setIsPlaying(false);
    };

    const onError = () => {
      setIsPlaying(false);
    };

    const audio = audioRef.current;
    audio.addEventListener("play", onPlay);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, []);

  const playFallbackSpeech = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(FALLBACK_TEXT);
      utterance.lang = "mr-IN";
      utterance.rate = 1.1; // Energetic tempo
      utterance.pitch = 1.2; // Lively comedic pitch like Ashok Saraf
      
      // Look for Marathi or Indian voice if available
      const voices = window.speechSynthesis.getVoices();
      const mrVoice = voices.find(
        (v) => v.lang.startsWith("mr") || v.lang.startsWith("hi") || v.lang.startsWith("en-IN")
      );
      if (mrVoice) {
        utterance.voice = mrVoice;
      }

      utterance.onstart = () => {
        setIsPlaying(true);
        setIsBlocked(false);
        setHasPlayed(true);
      };
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);

      window.speechSynthesis.speak(utterance);
    } catch {
      setIsPlaying(false);
    }
  }, []);

  const play = useCallback(
    async (forceUserGesture = false) => {
      const audio = audioRef.current;
      if (!audio) return;

      try {
        audio.currentTime = 0;
        await audio.play();
        setIsPlaying(true);
        setIsBlocked(false);
        setHasPlayed(true);
      } catch (err: unknown) {
        // If autoplay policy blocked unmuted audio
        const isNotAllowed =
          err instanceof Error &&
          (err.name === "NotAllowedError" || err.message.includes("play() failed"));

        if (isNotAllowed && !forceUserGesture) {
          setIsBlocked(true);
        } else {
          // If audio file playback failed, try speech synthesis fallback
          playFallbackSpeech();
        }
      }
    },
    [playFallbackSpeech]
  );

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  }, []);

  return {
    isPlaying,
    isBlocked,
    hasPlayed,
    play,
    stop,
  };
}
