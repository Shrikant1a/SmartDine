"use client";

import { useState } from "react";
import {
  Gift,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Ticket,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { CustomerReward } from "@/types/database";
import { toast } from "sonner";

interface RewardRedeemDialogProps {
  lang?: "en" | "mr";
  trigger?: React.ReactNode;
}

export function RewardRedeemDialog({
  lang = "en",
  trigger,
}: RewardRedeemDialogProps) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [redeemedReward, setRedeemedReward] = useState<CustomerReward | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  async function handleRedeem(e: React.FormEvent) {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return;

    setLoading(true);
    setError(null);
    setRedeemedReward(null);

    try {
      const res = await fetch("/api/rewards/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rewardCode: cleanCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to redeem reward");
        toast.error(data.error || "Failed to redeem reward");
        return;
      }

      setRedeemedReward(data.reward);
      toast.success(
        lang === "mr" ? "रिवॉर्ड यशस्वीपणे रिडीम झाले!" : "Reward redeemed successfully!",
      );
    } catch {
      setError("Network error while validating reward");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setCode("");
    setError(null);
    setRedeemedReward(null);
  }

  return (
    <>
      {trigger ? (
        <span onClick={() => setOpen(true)} className="inline-flex cursor-pointer">
          {trigger}
        </span>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setOpen(true)}
          className="gap-1.5 border-amber-500/40 bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300"
        >
          <Ticket className="h-4 w-4" />
          <span>{lang === "mr" ? "रिवॉर्ड रिडीम करा" : "Redeem Reward"}</span>
        </Button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 mb-2">
            <Gift className="h-6 w-6" />
          </div>
          <DialogTitle className="text-center text-lg font-bold">
            {lang === "mr" ? "ग्राहक रिवॉर्ड पडताळणी व रिडीम" : "Staff Reward Redemption"}
          </DialogTitle>
          <DialogDescription className="text-center text-xs">
            {lang === "mr"
              ? "ग्राहकाने दाखवलेला रिवॉर्ड कोड (उदा. RW-GOLD-7788) टाका व पडताळा."
              : "Enter customer's unique reward code to validate and redeem single-use coupon."}
          </DialogDescription>
        </DialogHeader>

        {!redeemedReward ? (
          <form onSubmit={handleRedeem} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="rwCode" className="text-xs font-semibold">
                {lang === "mr" ? "रिवॉर्ड कोड" : "Reward Code"}
              </Label>
              <Input
                id="rwCode"
                placeholder="e.g. RW-GOLD-7788"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="font-mono text-center tracking-widest text-base font-bold uppercase placeholder:tracking-normal placeholder:font-normal"
                autoFocus
                required
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-destructive/10 p-3 text-xs text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || !code.trim()}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {lang === "mr" ? "पडताळत आहे..." : "Validating..."}
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  {lang === "mr" ? "कोड पडताळा व रिडीम करा" : "Validate & Redeem"}
                </>
              )}
            </Button>
          </form>
        ) : (
          <div className="space-y-4 py-2 text-center animate-in fade-in zoom-in-95">
            <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-500/10 p-5 space-y-3">
              <Badge className="bg-emerald-600 text-white gap-1 px-3 py-1 font-bold">
                <Sparkles className="h-3.5 w-3.5" />
                {lang === "mr" ? "यशस्वीपणे रिडीम झाले!" : "Successfully Redeemed!"}
              </Badge>

              <h3 className="text-xl font-black text-foreground">
                {redeemedReward.reward?.title || "Special Offer"}
              </h3>

              <p className="text-xs text-muted-foreground">
                {redeemedReward.reward?.description || "Single-use reward verified"}
              </p>

              <div className="rounded-lg bg-card p-2 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300">
                Code: {redeemedReward.reward_code}
              </div>
            </div>

            <Button
              type="button"
              onClick={handleReset}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {lang === "mr" ? "आणखी एक कोड रिडीम करा" : "Redeem Another Code"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
}
