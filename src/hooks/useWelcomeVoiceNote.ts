"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const AUDIO_SRC = "/audio/welcome-dhamaalwadi.mp3";
const FALLBACK_TEXT = "अरे व्वा! वेलकम टू धमालवाडी! अहो काय राव, धमालवाडी मध्ये आपलं अगदी मनापासून स्वागत आहे! या, मेनू बघा आणि पोटभर खा!";

let globalAudio: HTMLAudioElement | null = null;

export function useWelcomeVoiceNote() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio element and attach eager global unlock listeners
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

    // Eager global unlock: On mobile browsers, the very first touch/gesture anywhere
    // on the screen should immediately play the welcome greeting without waiting
    const handleGlobalInteraction = () => {
      if (!audioRef.current || hasPlayed) return;
      audioRef.current.play().then(() => {
        setIsPlaying(true);
        setIsBlocked(false);
        setHasPlayed(true);
      }).catch(() => {
        // Ignored if user hasn't interacted or if already playing
      });
    };

    window.addEventListener("pointerdown", handleGlobalInteraction, { capture: true });
    window.addEventListener("touchstart", handleGlobalInteraction, { capture: true });
    window.addEventListener("click", handleGlobalInteraction, { capture: true });

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      window.removeEventListener("pointerdown", handleGlobalInteraction, { capture: true });
      window.removeEventListener("touchstart", handleGlobalInteraction, { capture: true });
      window.removeEventListener("click", handleGlobalInteraction, { capture: true });
    };
  }, [hasPlayed]);

  const playFallbackSpeech = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(FALLBACK_TEXT);
      utterance.lang = "mr-IN";
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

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
        const isNotAllowed =
          err instanceof Error &&
          (err.name === "NotAllowedError" || err.message.includes("play() failed"));

        if (isNotAllowed && !forceUserGesture) {
          setIsBlocked(true);
        } else {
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
