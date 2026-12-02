"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { selectMarathiFemaleVoice } from "@/lib/i18n/marathi-voice";

export type VoicePlaybackState =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "unavailable";

// Client-side cache for cloud-generated audio data URLs
const clientAudioCache = new Map<string, string>();

// Global single-playback coordinator so two voices never overlap
let activeStopCallback: (() => void) | null = null;

export function stopAllMarathiFoodVoices() {
  if (activeStopCallback) {
    activeStopCallback();
    activeStopCallback = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function useMarathiFoodVoice() {
  const [playbackState, setPlaybackState] =
    useState<VoicePlaybackState>("idle");
  const [activeDishId, setActiveDishId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [voiceSource, setVoiceSource] = useState<
    "browser-mr" | "cloud-tts" | null
  >(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentScriptRef = useRef<string>("");
  const currentDishIdRef = useRef<string | null>(null);
  const mrVoiceRef = useRef<SpeechSynthesisVoice | null>(null);

  // Discover Marathi (mr-IN) female voice via speechSynthesis + onvoiceschanged
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const loadVoices = () => {
      try {
        const voices = window.speechSynthesis.getVoices();
        mrVoiceRef.current = selectMarathiFemaleVoice(voices);
      } catch {
        mrVoiceRef.current = null;
      }
    };

    loadVoices();
    const synth = window.speechSynthesis;
    synth.onvoiceschanged = loadVoices;

    return () => {
      if (synth.onvoiceschanged === loadVoices) {
        synth.onvoiceschanged = null;
      }
    };
  }, []);

  const stop = useCallback(() => {
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setPlaybackState("idle");
    setActiveDishId(null);
    setStatusMessage(null);
  }, []);

  // Stop playback when component unmounts / customer navigates away
  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const playWithCloudTts = useCallback(
    async (dishId: string, script: string): Promise<boolean> => {
      try {
        let dataUrl = clientAudioCache.get(script);
        if (!dataUrl) {
          const res = await fetch("/api/tts/marathi", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: script }),
          });
          if (!res.ok) return false;
          const json = (await res.json()) as {
            available?: boolean;
            audioContent?: string;
            mimeType?: string;
          };
          if (!json.available || !json.audioContent) return false;
          dataUrl = `data:${json.mimeType || "audio/mpeg"};base64,${json.audioContent}`;
          clientAudioCache.set(script, dataUrl);
        }

        const audio = new Audio(dataUrl);
        audioRef.current = audio;
        audio.onended = () => {
          setPlaybackState("idle");
          setActiveDishId(null);
        };
        audio.onerror = () => {
          setPlaybackState("unavailable");
          setActiveDishId(null);
        };

        await audio.play();
        setVoiceSource("cloud-tts");
        setPlaybackState("playing");
        setActiveDishId(dishId);
        setStatusMessage(null);
        return true;
      } catch {
        return false;
      }
    },
    [],
  );

  const play = useCallback(
    async (dishId: string, script: string) => {
      if (!script.trim()) return;

      // Ensure no other voice is playing concurrently
      stopAllMarathiFoodVoices();
      activeStopCallback = stop;

      currentDishIdRef.current = dishId;
      currentScriptRef.current = script;
      setStatusMessage(null);
      setPlaybackState("loading");
      setActiveDishId(dishId);

      // Refresh voices in case they loaded asynchronously
      let mrVoice = mrVoiceRef.current;
      if (
        !mrVoice &&
        typeof window !== "undefined" &&
        "speechSynthesis" in window
      ) {
        mrVoice = selectMarathiFemaleVoice(window.speechSynthesis.getVoices());
        mrVoiceRef.current = mrVoice;
      }

      if (
        mrVoice &&
        typeof window !== "undefined" &&
        "speechSynthesis" in window
      ) {
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(script);
          utterance.voice = mrVoice;
          utterance.lang = "mr-IN";
          utterance.rate = 0.94;
          utterance.pitch = 1.12;

          utterance.onstart = () => {
            setVoiceSource("browser-mr");
            setPlaybackState("playing");
            setActiveDishId(dishId);
          };
          utterance.onpause = () => {
            setPlaybackState("paused");
          };
          utterance.onresume = () => {
            setPlaybackState("playing");
          };
          utterance.onend = () => {
            setPlaybackState("idle");
            setActiveDishId(null);
          };
          utterance.onerror = () => {
            setPlaybackState("idle");
            setActiveDishId(null);
          };

          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // Fall through to cloud TTS check
        }
      }

      // Fallback to optional Cloud TTS provider (never use unrelated language voice)
      const cloudOk = await playWithCloudTts(dishId, script);
      if (!cloudOk) {
        setPlaybackState("unavailable");
        setActiveDishId(null);
        setVoiceSource(null);
        setStatusMessage(
          "या डिव्हाइसवर मराठी आवाज उपलब्ध नाही. कृपया खाली दिलेली मराठी माहिती वाचा. (Marathi voice is unavailable on this device.)",
        );
      }
    },
    [playWithCloudTts, stop],
  );

  const pause = useCallback(() => {
    if (voiceSource === "cloud-tts" && audioRef.current) {
      audioRef.current.pause();
      setPlaybackState("paused");
      return;
    }
    if (
      voiceSource === "browser-mr" &&
      typeof window !== "undefined" &&
      "speechSynthesis" in window
    ) {
      window.speechSynthesis.pause();
      setPlaybackState("paused");
    }
  }, [voiceSource]);

  const resume = useCallback(() => {
    if (voiceSource === "cloud-tts" && audioRef.current) {
      void audioRef.current.play();
      setPlaybackState("playing");
      return;
    }
    if (
      voiceSource === "browser-mr" &&
      typeof window !== "undefined" &&
      "speechSynthesis" in window
    ) {
      window.speechSynthesis.resume();
      setPlaybackState("playing");
    }
  }, [voiceSource]);

  const replay = useCallback(() => {
    if (currentDishIdRef.current && currentScriptRef.current) {
      void play(currentDishIdRef.current, currentScriptRef.current);
    }
  }, [play]);

  return {
    playbackState,
    activeDishId,
    statusMessage,
    voiceSource,
    play,
    pause,
    resume,
    stop,
    replay,
  };
}
