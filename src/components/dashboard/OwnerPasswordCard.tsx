"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface OwnerPasswordCardProps {
  ownerEmail: string;
  ownerPhone: string | null;
  whatsappConfigured: boolean;
}

type Step = "idle" | "otp_sent" | "verified";

export function OwnerPasswordCard({
  ownerEmail,
  ownerPhone,
  whatsappConfigured,
}: OwnerPasswordCardProps) {
  const [step, setStep] = useState<Step>("idle");
  const [channel, setChannel] = useState<"email" | "phone">("email");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sentDestination, setSentDestination] = useState("");

  const canUsePhone = Boolean(ownerPhone && whatsappConfigured);

  async function handleSendOtp() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings/password-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", channel }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to send OTP");
        return;
      }
      setSentDestination(data.destination || ownerEmail);
      setOtp("");
      setStep("otp_sent");
      toast.success(`OTP sent to ${data.destination || ownerEmail}`);
    } catch {
      toast.error("Network error while sending OTP");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = otp.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      toast.error("Please enter the 6-digit OTP code");
      return;
    }

    if (channel === "phone") {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/settings/password-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "verify_phone", otp: cleaned }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Invalid or expired OTP");
          return;
        }
      } catch {
        toast.error("Network error while verifying OTP");
        return;
      } finally {
        setLoading(false);
      }
    }

    setStep("verified");
  }

  async function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 10) {
      toast.error("New password must be at least 10 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings/password-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          channel,
          otp: otp.trim(),
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not update password");
        // If OTP failed validation on Supabase update, return to OTP step
        if (
          typeof data.error === "string" &&
          data.error.toLowerCase().includes("otp") ||
          typeof data.error === "string" &&
          data.error.toLowerCase().includes("nonce") ||
          typeof data.error === "string" &&
          data.error.toLowerCase().includes("token")
        ) {
          setStep("otp_sent");
        }
        return;
      }

      toast.success("Owner admin password updated successfully!");
      setStep("idle");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setSentDestination("");
    } catch {
      toast.error("Network error while updating password");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setStep("idle");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setSentDestination("");
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <KeyRound className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-base">
              Owner Admin Password Change
            </CardTitle>
            <CardDescription className="text-xs">
              Verify via OTP on your registered email or mobile number before
              setting a new password.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {step === "idle" && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setChannel("email")}
                className={cn(
                  "flex items-start gap-3 rounded-lg border p-3 text-left transition-all",
                  channel === "email"
                    ? "border-amber-600 bg-amber-500/10"
                    : "border-border hover:bg-muted/50"
                )}
              >
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">
                    Registered Email
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {ownerEmail}
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={!canUsePhone}
                onClick={() => {
                  if (canUsePhone) setChannel("phone");
                }}
                className={cn(
                  "flex items-start gap-3 rounded-lg border p-3 text-left transition-all",
                  !canUsePhone
                    ? "cursor-not-allowed border-border/60 bg-muted/20 opacity-60"
                    : channel === "phone"
                      ? "border-amber-600 bg-amber-500/10"
                      : "border-border hover:bg-muted/50"
                )}
              >
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">
                    Registered Mobile
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {ownerPhone
                      ? whatsappConfigured
                        ? ownerPhone
                        : `${ownerPhone} (SMS/WhatsApp not configured)`
                      : "No mobile registered"}
                  </p>
                </div>
              </button>
            </div>

            <Button
              type="button"
              onClick={() => void handleSendOtp()}
              disabled={loading}
              variant="outline"
              className="gap-2 border-amber-500/40 hover:bg-amber-500/10"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-amber-600" />
              )}
              Send OTP to Change Password
            </Button>
          </div>
        )}

        {step === "otp_sent" && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-foreground">
              A 6-digit OTP has been sent to{" "}
              <span className="font-semibold">{sentDestination}</span>. Enter
              the OTP below to unlock password reset.
            </div>

            <div className="max-w-xs space-y-1.5">
              <Label htmlFor="ownerOtp">Enter 6-Digit OTP</Label>
              <Input
                id="ownerOtp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="font-mono text-base tracking-widest"
                required
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" disabled={loading || otp.length !== 6}>
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Verify OTP
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => void handleSendOtp()}
              >
                Resend OTP
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={loading}
                onClick={handleReset}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {step === "verified" && (
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>OTP verified. Enter your new owner admin password below.</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="newOwnerPass">
                  New Password (min 10 characters)
                </Label>
                <div className="relative">
                  <Input
                    id="newOwnerPass"
                    type={showPassword ? "text" : "password"}
                    minLength={10}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="pr-9"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirmOwnerPass">Confirm New Password</Label>
                <Input
                  id="confirmOwnerPass"
                  type={showPassword ? "text" : "password"}
                  minLength={10}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <KeyRound className="mr-2 h-4 w-4" />
                )}
                Update Password
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={loading}
                onClick={handleReset}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
