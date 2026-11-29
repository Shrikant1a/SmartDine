"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, Gift, Clock, CheckCircle2, Copy, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { CustomerReward } from "@/types/database";
import { toast } from "sonner";

interface ScratchCardModalProps {
  reward: CustomerReward | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRewardScratched: (scratchedReward: CustomerReward) => void;
  lang?: "en" | "mr";
}

export function ScratchCardModal({
  reward,
  open,
  onOpenChange,
  onRewardScratched,
  lang = "en",
}: ScratchCardModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scratchedLocally, setScratchedLocally] = useState(false);
  const [copied, setCopied] = useState(false);
  const isScratchingRef = useRef(false);

  const isScratched =
    reward?.status === "active" ||
    reward?.status === "redeemed" ||
    scratchedLocally;

  // Initialize canvas overlay with gold foil
  useEffect(() => {
    if (!open || !reward || isScratched) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = (canvas.width = canvas.offsetWidth * 2);
    const height = (canvas.height = canvas.offsetHeight * 2);

    // Gold foil metallic gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#D97706");
    grad.addColorStop(0.3, "#F59E0B");
    grad.addColorStop(0.5, "#FDE68A");
    grad.addColorStop(0.7, "#D97706");
    grad.addColorStop(1, "#92400E");

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Decorative pattern & shimmer
    ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
    for (let i = -width; i < width * 2; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 40, height);
      ctx.lineWidth = 14;
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.stroke();
    }

    // Scratch instruction text
    ctx.fillStyle = "#78350F";
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      lang === "mr" ? "✨ स्क्रॅच करून गिफ्ट मिळवा ✨" : "✨ Scratch to Reveal Reward ✨",
      width / 2,
      height / 2 - 12,
    );

    ctx.font = "16px sans-serif";
    ctx.fillStyle = "#92400E";
    ctx.fillText(
      lang === "mr" ? "बोटाने किंवा माऊसने घासा" : "Rub gently with finger or mouse",
      width / 2,
      height / 2 + 22,
    );
  }, [open, reward, isScratched, lang]);

  async function handleScratchFinish() {
    if (!reward || isScratched) return;
    setScratchedLocally(true);
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([40, 60, 100]);
    }

    try {
      const res = await fetch(`/api/rewards/${reward.id}/scratch`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok && data.reward) {
        onRewardScratched(data.reward);
        toast.success(
          lang === "mr"
            ? "अभिनंदन! नवीन रिवॉर्ड अनलॉक झाले!"
            : "Congratulations! You unlocked a new reward!",
        );
      }
    } catch {
      // Offline fallback
    }
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    isScratchingRef.current = true;
    handlePointerMove(e);
  }

  function handlePointerUp() {
    isScratchingRef.current = false;
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isScratchingRef.current || isScratched) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 32, 0, Math.PI * 2);
    ctx.fill();

    // Sample clearing percentage
    checkClearedPercentage(ctx, canvas);
  }

  let checkCounter = 0;
  function checkClearedPercentage(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
  ) {
    checkCounter++;
    if (checkCounter % 12 !== 0) return;

    try {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imgData.data;
      let transparent = 0;
      const step = 64; // Sample every 16th pixel for performance
      for (let i = 3; i < pixels.length; i += step * 4) {
        if (pixels[i] < 128) transparent++;
      }
      const totalSampled = pixels.length / (step * 4);
      if (transparent / totalSampled > 0.38) {
        void handleScratchFinish();
      }
    } catch {
      // Ignore security errors on cross-origin
    }
  }

  function copyCode() {
    if (!reward?.reward_code) return;
    navigator.clipboard.writeText(reward.reward_code);
    setCopied(true);
    toast.success(lang === "mr" ? "कोड कॉपी केला!" : "Reward code copied!");
    setTimeout(() => setCopied(false), 2000);
  }

  if (!reward) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden border-amber-500/30">
        <DialogHeader className="p-5 pb-2 text-center bg-gradient-to-b from-amber-500/15 to-transparent">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md mb-2">
            <Gift className="h-6 w-6 animate-bounce" />
          </div>
          <DialogTitle className="text-xl font-extrabold text-foreground">
            {lang === "mr" ? "लकी स्क्रॅच कार्ड!" : "Lucky Scratch Card Reward!"}
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            {lang === "mr"
              ? "स्मार्टडाइन लॉयल्टी रिवॉर्ड — स्क्रॅच करा व मोफत डिश किंवा डिस्काउंट मिळवा!"
              : "SmartDine Loyalty Milestone — Scratch below to reveal your prize!"}
          </p>
        </DialogHeader>

        <div className="p-5 pt-2 space-y-4">
          {/* Scratch Area Container */}
          <div className="relative min-h-[220px] w-full overflow-hidden rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-amber-500/10 via-card to-amber-600/10 p-5 shadow-inner flex flex-col items-center justify-center text-center">
            {/* Underneath: The Actual Prize */}
            <div className="space-y-3 z-0 w-full animate-in fade-in zoom-in-95 duration-300">
              <Badge className="bg-emerald-600 text-white gap-1 px-3 py-1 font-semibold">
                <Sparkles className="h-3.5 w-3.5" />
                {lang === "mr" ? "विशेष भेट" : "Special Reward"}
              </Badge>

              <h3 className="text-2xl font-black text-amber-900 dark:text-amber-200 tracking-tight">
                {reward.reward?.title || "Surprise Delight"}
              </h3>

              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                {reward.reward?.description ||
                  (lang === "mr"
                    ? "रेस्टॉरंटमध्ये बिल भरताना किंवा काउंटरवर हा कोड दाखवून रिडीम करा."
                    : "Show this code to staff or counter when dining to redeem.")}
              </p>

              {/* Secret Reward Code */}
              <div className="flex items-center justify-center gap-2 pt-1">
                <div className="flex items-center gap-2 rounded-xl border-2 border-dashed border-amber-500/60 bg-amber-500/10 px-4 py-2 font-mono text-base font-bold text-amber-700 dark:text-amber-300">
                  <span>{reward.reward_code}</span>
                  <button
                    type="button"
                    onClick={copyCode}
                    className="p-1 rounded-md hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 transition"
                    title="Copy Code"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                <span>
                  {lang === "mr" ? "वैधता:" : "Valid until:"}{" "}
                  {new Date(reward.expires_at).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* Overlaid HTML5 Canvas Scratch Foil */}
            {!isScratched && (
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="absolute inset-0 z-10 h-full w-full cursor-pointer touch-none select-none rounded-2xl"
              />
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-3 pt-1">
            {!isScratched ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  className="flex-1 text-xs"
                >
                  {lang === "mr" ? "नंतर स्क्रॅच करा" : "Scratch Later"}
                </Button>
                <Button
                  type="button"
                  onClick={() => void handleScratchFinish()}
                  className="flex-1 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
                >
                  {lang === "mr" ? "थेट उघडा ✨" : "Reveal Prize ✨"}
                </Button>
              </>
            ) : (
              <Button
                type="button"
                onClick={() => onOpenChange(false)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                {lang === "mr" ? "पूर्ण झाले / Done" : "Done / Got it!"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
