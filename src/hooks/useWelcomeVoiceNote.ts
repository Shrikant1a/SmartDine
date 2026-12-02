"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const AUDIO_SRC = "/audio/welcome-restivo.mp3";
const FALLBACK_TEXT = "नमस्कार! आमच्या रेस्टॉरंटमध्ये आपलं मनःपूर्वक स्वागत आहे. मेनू पहा आणि जे आवडेल ते मागवा. धन्यवाद!";

let globalAudio: HTMLAudioElement | null = null;

export function useWelcomeVoiceNote() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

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

    // Eager global unlock on first interaction as a safety net
    const handleGlobalInteraction = () => {
      if (!audioRef.current || hasPlayed) return;
      audioRef.current.play().then(() => {
        setIsPlaying(true);
        setIsBlocked(false);
        setHasPlayed(true);
      }).catch(() => {
        // Ignored
      });
    };

    window.addEventListener("pointerdown", handleGlobalInteraction, { capture: true, once: true });
    window.addEventListener("touchstart", handleGlobalInteraction, { capture: true, once: true });
    window.addEventListener("scroll", handleGlobalInteraction, { capture: true, once: true });

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      window.removeEventListener("pointerdown", handleGlobalInteraction, { capture: true });
      window.removeEventListener("touchstart", handleGlobalInteraction, { capture: true });
      window.removeEventListener("scroll", handleGlobalInteraction, { capture: true });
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
