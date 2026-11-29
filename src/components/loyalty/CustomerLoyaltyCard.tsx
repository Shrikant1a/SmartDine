"use client";

import { useEffect, useState } from "react";
import {
  Gift,
  Sparkles,
  CheckCircle2,
  Phone,
  Search,
  Copy,
  Check,
  Clock,
  Award,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScratchCardModal } from "./ScratchCardModal";
import type { CustomerReward, Customer } from "@/types/database";
import { toast } from "sonner";

interface CustomerLoyaltyCardProps {
  initialPhone?: string | null;
  restaurantId?: string;
  lang?: "en" | "mr";
  className?: string;
}

export function CustomerLoyaltyCard({
  initialPhone = null,
  restaurantId,
  lang = "en",
  className = "",
}: CustomerLoyaltyCardProps) {
  const [phone, setPhone] = useState(() => {
    if (initialPhone) return initialPhone;
    if (typeof window !== "undefined") {
      return localStorage.getItem("smartdine-customer-phone") || "";
    }
    return "";
  });
  const [inputPhone, setInputPhone] = useState(() => {
    if (initialPhone) return initialPhone;
    if (typeof window !== "undefined") {
      return localStorage.getItem("smartdine-customer-phone") || "";
    }
    return "";
  });
  const [loading, setLoading] = useState(false);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [totalStamps, setTotalStamps] = useState(0);
  const [currentCycleStamps, setCurrentCycleStamps] = useState(0);
  const [stampsRequired, setStampsRequired] = useState(5);
  const [rewards, setRewards] = useState<CustomerReward[]>([]);
  const [activeScratchReward, setActiveScratchReward] =
    useState<CustomerReward | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Fetch loyalty profile whenever phone changes
  useEffect(() => {
    if (!phone) return;

    let ignore = false;
    async function fetchLoyalty() {
      try {
        setLoading(true);
        const url = `/api/loyalty/status?phone=${encodeURIComponent(phone)}${
          restaurantId ? `&restaurantId=${restaurantId}` : ""
        }`;
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        if (!ignore) {
          setCustomer(data.customer);
          setTotalStamps(data.totalStamps || 0);
          setCurrentCycleStamps(data.currentCycleStamps || 0);
          setStampsRequired(data.stampsRequired || 5);
          setRewards(data.rewards || []);

          // Automatically open scratch card if there is an unscratched reward
          const unscratched = (data.rewards || []).find(
            (r: CustomerReward) => r.status === "unscratched",
          );
          if (unscratched) {
            setActiveScratchReward(unscratched);
          }
        }
      } catch (err) {
        console.error("Failed to load loyalty:", err);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void fetchLoyalty();
    return () => {
      ignore = true;
    };
  }, [phone, restaurantId]);

  function handlePhoneLookup(e: React.FormEvent) {
    e.preventDefault();
    if (!inputPhone.trim()) return;
    setPhone(inputPhone.trim());
    if (typeof window !== "undefined") {
      localStorage.setItem("smartdine-customer-phone", inputPhone.trim());
    }
  }

  function handleCopy(code: string) {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(lang === "mr" ? "कोड कॉपी केला!" : "Reward code copied!");
    setTimeout(() => setCopiedCode(null), 2000);
  }

  const visitsNeeded = Math.max(0, stampsRequired - currentCycleStamps);
  const unscratchedReward = rewards.find((r) => r.status === "unscratched");
  const activeRewards = rewards.filter((r) => r.status === "active");

  return (
    <div className={`space-y-4 ${className}`}>
      {/* 1. STAMP CARD CONTAINER */}
      <Card className="overflow-hidden border-2 border-amber-500/40 bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 text-white shadow-lg">
        <CardContent className="p-5 sm:p-6 space-y-5">
          {/* Header & Visit Counter */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/30 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs text-white">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold tracking-tight">
                  {lang === "mr" ? "लॉयल्टी व्हिजिट कार्ड" : "Loyalty Visit Card"}
                </h3>
                <p className="text-xs text-amber-100">
                  {customer
                    ? `${customer.name} • ${totalStamps} ${lang === "mr" ? "एकूण व्हिजिट्स" : "total visits"}`
                    : (lang === "mr" ? "अतिथी रिवॉर्ड्स" : "Guest Rewards")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 font-mono text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>
                {currentCycleStamps} / {stampsRequired}{" "}
                {lang === "mr" ? "स्टॅम्प्स" : "Stamps"}
              </span>
            </div>
          </div>

          {/* Stamp Circles */}
          <div className="flex items-center justify-between gap-2 py-1">
            {Array.from({ length: stampsRequired }).map((_, idx) => {
              const isFilled = idx < currentCycleStamps;
              const isFinal = idx === stampsRequired - 1;

              return (
                <div
                  key={idx}
                  className="flex flex-col items-center gap-1.5 flex-1"
                >
                  <div
                    className={`flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl transition-all duration-300 ${
                      isFilled
                        ? "bg-gradient-to-tr from-amber-300 to-yellow-100 text-amber-900 shadow-md scale-105 font-bold"
                        : "border-2 border-dashed border-white/40 bg-white/10 text-white/50"
                    }`}
                  >
                    {isFilled ? (
                      <CheckCircle2 className="h-6 w-6 text-amber-800" />
                    ) : isFinal ? (
                      <Gift className="h-5 w-5 text-amber-200 animate-pulse" />
                    ) : (
                      <span className="text-xs font-mono font-bold">#{idx + 1}</span>
                    )}
                  </div>
                  <span className="text-[10px] text-amber-200 font-medium">
                    {isFinal
                      ? (lang === "mr" ? "गिफ्ट" : "Reward")
                      : `${lang === "mr" ? "भेट" : "Visit"} ${idx + 1}`}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Milestone Progress Text */}
          <div className="rounded-xl bg-black/20 p-3 text-center backdrop-blur-xs">
            {unscratchedReward ? (
              <p className="text-xs font-bold text-amber-200 flex items-center justify-center gap-1.5">
                <Sparkles className="h-4 w-4 text-amber-300 animate-spin" />
                <span>
                  {lang === "mr"
                    ? "अभिनंदन! नवीन स्क्रॅच कार्ड अनलॉक झाले आहे!"
                    : "Milestone reached! You unlocked a Scratch Card!"}
                </span>
              </p>
            ) : visitsNeeded === 0 ? (
              <p className="text-xs font-bold text-amber-200">
                {lang === "mr"
                  ? "पुढील बिलासोबत लगेच नवीन स्क्रॅच कार्ड मिळेल!"
                  : "Pay your bill to receive your instant Scratch Card!"}
              </p>
            ) : (
              <p className="text-xs text-amber-100">
                {lang === "mr" ? (
                  <>
                    पुढील रिवॉर्डसाठी फक्त{" "}
                    <strong className="text-white text-sm">{visitsNeeded}</strong>{" "}
                    अधिक व्हिजिट बाकी!
                  </>
                ) : (
                  <>
                    Only{" "}
                    <strong className="text-white text-sm">{visitsNeeded}</strong>{" "}
                    more visit{visitsNeeded > 1 ? "s" : ""} to your next Scratch Card!
                  </>
                )}
              </p>
            )}
          </div>

          {/* Unscratched Scratch Card Trigger Banner */}
          {unscratchedReward && (
            <button
              type="button"
              onClick={() => setActiveScratchReward(unscratchedReward)}
              className="w-full group flex items-center justify-between p-3.5 rounded-xl border border-yellow-300 bg-gradient-to-r from-yellow-300 via-amber-200 to-yellow-300 text-amber-950 font-black shadow-md hover:scale-[1.02] active:scale-95 transition-all text-left"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-amber-900 text-yellow-300">
                  <Gift className="h-5 w-5 animate-bounce" />
                </div>
                <div>
                  <p className="text-sm leading-tight">
                    {lang === "mr"
                      ? "✨ स्क्रॅच कार्ड उपलब्ध! (टॅप करा) ✨"
                      : "✨ Scratch Card Available! Tap to Reveal ✨"}
                  </p>
                  <p className="text-[11px] font-medium text-amber-800">
                    {lang === "mr"
                      ? "मोफत पदार्थ किंवा डिस्काउंट जिंका"
                      : "Scratch to unlock your surprise reward"}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
          )}

          {/* Phone Lookup Input Bar */}
          <form
            onSubmit={handlePhoneLookup}
            className="flex items-center gap-2 pt-1 border-t border-amber-400/20"
          >
            <div className="relative flex-1">
              <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-amber-200" />
              <Input
                type="tel"
                placeholder={
                  lang === "mr"
                    ? "मोबाईल नंबर टाका (उदा. 98220 12345)"
                    : "Enter mobile (e.g. 98220 12345)"
                }
                value={inputPhone}
                onChange={(e) => setInputPhone(e.target.value)}
                className="h-8 pl-8 text-xs bg-black/20 border-white/30 text-white placeholder:text-amber-200/60 focus-visible:ring-amber-300"
              />
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={loading}
              className="h-8 bg-white hover:bg-amber-100 text-amber-900 text-xs font-bold px-3 shrink-0"
            >
              <Search className="h-3 w-3 mr-1" />
              {lang === "mr" ? "पहा" : "Check"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* 2. ACTIVE REWARDS LIST */}
      {activeRewards.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-1">
            {lang === "mr" ? "तुमची सक्रिय रिवॉर्ड्स" : "Your Active Rewards"}
          </h4>

          <div className="grid gap-2.5">
            {activeRewards.map((cr) => (
              <Card
                key={cr.id}
                className="border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/20 overflow-hidden"
              >
                <CardContent className="p-3.5 flex items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-foreground truncate">
                        {cr.reward?.title || "Special Dining Voucher"}
                      </span>
                      <Badge className="bg-emerald-600 text-white text-[10px] py-0 px-1.5">
                        {lang === "mr" ? "वापरण्यासाठी सज्ज" : "Active"}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>
                        {lang === "mr" ? "वैध:" : "Expires:"}{" "}
                        {new Date(cr.expires_at).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-[11px] text-muted-foreground">
                      {lang === "mr"
                        ? "ऑर्डर देताना किंवा काउंटरवर हा कोड दाखवा."
                        : "Show this code to server or cashier to apply."}
                    </p>
                  </div>

                  {/* Copyable Code Box */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <div className="flex items-center gap-1.5 rounded-lg border border-dashed border-emerald-600/50 bg-card px-2.5 py-1.5 font-mono text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      <span>{cr.reward_code}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(cr.reward_code)}
                        className="p-1 hover:bg-muted rounded text-foreground/70"
                        title="Copy Code"
                      >
                        {copiedCode === cr.reward_code ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 3. SCRATCH CARD MODAL */}
      <ScratchCardModal
        reward={activeScratchReward}
        open={Boolean(activeScratchReward)}
        onOpenChange={(isOpen) => !isOpen && setActiveScratchReward(null)}
        onRewardScratched={(scratched) => {
          setRewards((prev) =>
            prev.map((r) => (r.id === scratched.id ? scratched : r)),
          );
        }}
        lang={lang}
      />
    </div>
  );
}
