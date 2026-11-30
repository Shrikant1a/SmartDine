"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const ORDER_CHIME_SRC = "/audio/order-chime.wav";
const SERVICE_CHIME_SRC = "/audio/service-chime.wav";

/**
 * Universal alert sound controller for Kitchen, Waiter, and Admin dashboards.
 * Plays crisp metallic restaurant bell chimes for:
 * 1. New Orders
 * 2. Service Requests (Call Waiter, Water, Cutlery, Clean Table)
 *
 * Uses preloaded HTML5 Audio with instant Web Audio API fallback.
 */
export function useStaffAlertSound() {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("smartdine-staff-sound");
      if (saved !== null) return saved === "true";
    }
    return true;
  });
  const audioUnlockedRef = useRef(false);
  const orderAudioRef = useRef<HTMLAudioElement | null>(null);
  const serviceAudioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);

  // Initialize audio and attach interaction listener
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      orderAudioRef.current = new Audio(ORDER_CHIME_SRC);
      orderAudioRef.current.preload = "auto";
      serviceAudioRef.current = new Audio(SERVICE_CHIME_SRC);
      serviceAudioRef.current.preload = "auto";
    } catch {
      // Ignore audio constructor errors
    }

    // Auto-unlock audio on the first staff click/touch anywhere on the dashboard
    const unlockAudio = () => {
      audioUnlockedRef.current = true;
      if (!ctxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          ctxRef.current = new AudioCtx();
        }
      }
      if (ctxRef.current && ctxRef.current.state === "suspended") {
        void ctxRef.current.resume();
      }
    };

    window.addEventListener("pointerdown", unlockAudio, { once: true, capture: true });
    window.addEventListener("click", unlockAudio, { once: true, capture: true });

    const onSoundChange = (e: Event) => {
      if (e instanceof CustomEvent && typeof e.detail === "boolean") {
        setSoundEnabled(e.detail);
      } else {
        const saved = localStorage.getItem("smartdine-staff-sound");
        if (saved !== null) {
          setSoundEnabled(saved === "true");
        }
      }
    };
    window.addEventListener("smartdine-staff-sound-change", onSoundChange);
    window.addEventListener("storage", onSoundChange);

    return () => {
      window.removeEventListener("pointerdown", unlockAudio, { capture: true });
      window.removeEventListener("click", unlockAudio, { capture: true });
      window.removeEventListener("smartdine-staff-sound-change", onSoundChange);
      window.removeEventListener("storage", onSoundChange);
    };
  }, []);

  // Web Audio oscillator fallback for Order Chime
  const playOrderOscillator = useCallback(() => {
    try {
      if (!ctxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        ctxRef.current = new AudioCtx();
      }
      const ctx = ctxRef.current;
      if (ctx.state === "suspended") void ctx.resume();

      const now = ctx.currentTime;
      const tones = [1046.5, 1318.5, 1567.98]; // C6 -> E6 -> G6

      tones.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);

        gain.gain.setValueAtTime(0.001, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.35, now + idx * 0.12 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.4);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.45);
      });
    } catch {
      // Audio fallback silenced
    }
  }, []);

  // Web Audio oscillator fallback for Service Chime (Ding-Dong)
  const playServiceOscillator = useCallback(() => {
    try {
      if (!ctxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        ctxRef.current = new AudioCtx();
      }
      const ctx = ctxRef.current;
      if (ctx.state === "suspended") void ctx.resume();

      const now = ctx.currentTime;
      const tones = [783.99, 659.25]; // G5 -> E5 (Ding-Dong)

      tones.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.22);

        gain.gain.setValueAtTime(0.001, now + idx * 0.22);
        gain.gain.exponentialRampToValueAtTime(0.35, now + idx * 0.22 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.22 + 0.45);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.22);
        osc.stop(now + idx * 0.22 + 0.5);
      });
    } catch {
      // Audio fallback silenced
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("smartdine-staff-sound", String(next));
        window.dispatchEvent(
          new CustomEvent("smartdine-staff-sound-change", { detail: next })
        );
      }
      return next;
    });
  }, []);

  const playOrderChime = useCallback(() => {
    if (!soundEnabled) return;
    if (orderAudioRef.current) {
      orderAudioRef.current.currentTime = 0;
      orderAudioRef.current.play().catch(() => {
        playOrderOscillator();
      });
    } else {
      playOrderOscillator();
    }
  }, [soundEnabled, playOrderOscillator]);

  const playServiceChime = useCallback(() => {
    if (!soundEnabled) return;
    if (serviceAudioRef.current) {
      serviceAudioRef.current.currentTime = 0;
      serviceAudioRef.current.play().catch(() => {
        playServiceOscillator();
      });
    } else {
      playServiceOscillator();
    }
  }, [soundEnabled, playServiceOscillator]);

  return {
    soundEnabled,
    toggleSound,
    playOrderChime,
    playServiceChime,
    // Backwards-compatible aliases
    playNewOrderChime: playOrderChime,
    playServiceCallChime: playServiceChime,
  };
}
