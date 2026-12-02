"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Loader2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Square,
  UtensilsCrossed,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { VegIndicator } from "@/components/customer/VegIndicator";
import { calculateLinePricing, formatINR } from "@/services/pricing";
import { useLanguage } from "@/hooks/useLanguage";
import { useMarathiFoodVoice } from "@/hooks/useMarathiFoodVoice";
import {
  buildMarathiDishNarration,
  getMarathiDishDescription,
  getMarathiDishDisplayName,
} from "@/lib/i18n/marathi-voice";
import type { MenuItemWithOptions } from "@/services/customer-menu";
import type { CartAddonSelection, CartEntry } from "@/hooks/useCartStore";

interface FoodDetailDialogProps {
  item: MenuItemWithOptions | null;
  initialEntry?: CartEntry | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (entry: Omit<CartEntry, "cartKey">) => void;
  translateText?: (text: string) => string;
  autoPlayVoice?: boolean;
  onPlayingDishChange?: (dishId: string | null) => void;
}

export function FoodDetailDialog({
  item,
  initialEntry,
  open,
  onOpenChange,
  onConfirm,
  translateText,
  autoPlayVoice = false,
  onPlayingDishChange,
}: FoodDetailDialogProps) {
  const { lang, t } = useLanguage();
  const tr = useMemo(() => translateText ?? ((s: string) => s), [translateText]);
  const {
    playbackState,
    activeDishId,
    statusMessage,
    play,
    pause,
    resume,
    stop,
  } = useMarathiFoodVoice();

  const marathiScript = useMemo(
    () => (item ? buildMarathiDishNarration(item, tr) : ""),
    [item, tr],
  );

  // Sync playing dish ID back to menu card highlight
  useEffect(() => {
    onPlayingDishChange?.(
      playbackState === "playing" || playbackState === "paused"
        ? activeDishId
        : null,
    );
  }, [playbackState, activeDishId, onPlayingDishChange]);

  // Auto-play Marathi female voice when opened from dish card/image/name in Marathi mode; stop on close
  const lastAutoPlayedKeyRef = useRef<string>("");
  useEffect(() => {
    if (!open || !item) {
      lastAutoPlayedKeyRef.current = "";
      stop();
      return;
    }

    const playKey = `${item.id}:${autoPlayVoice}:${lang}`;
    if (
      autoPlayVoice &&
      lang === "mr" &&
      marathiScript &&
      lastAutoPlayedKeyRef.current !== playKey
    ) {
      lastAutoPlayedKeyRef.current = playKey;
      const timer = setTimeout(() => {
        void play(item.id, marathiScript);
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [open, item, autoPlayVoice, lang, marathiScript, play, stop]);
  const defaultVariant = useMemo(() => {
    if (!item || item.variants.length === 0) return null;
    if (initialEntry?.variantId) {
      return item.variants.find((v) => v.id === initialEntry.variantId) ?? null;
    }
    return (
      item.variants.find((v) => v.is_default && v.is_available) ??
      item.variants.find((v) => v.is_available) ??
      null
    );
  }, [item, initialEntry]);

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    defaultVariant?.id ?? null,
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>(
    initialEntry?.addons.map((a) => a.id) ?? [],
  );
  const [quantity, setQuantity] = useState<number>(initialEntry?.quantity ?? 1);
  const [instructions, setInstructions] = useState<string>(
    initialEntry?.specialInstructions ?? "",
  );

  // Sync local selection whenever modal opens for a different item
  const [trackedKey, setTrackedKey] = useState<string>("");
  const currentKey = `${item?.id ?? ""}:${initialEntry?.cartKey ?? "new"}:${open}`;
  if (currentKey !== trackedKey) {
    setTrackedKey(currentKey);
    if (open && item) {
      const nextVar =
        (initialEntry?.variantId
          ? item.variants.find((v) => v.id === initialEntry.variantId)
          : undefined) ??
        item.variants.find((v) => v.is_default && v.is_available) ??
        item.variants.find((v) => v.is_available) ??
        null;
      setSelectedVariantId(nextVar?.id ?? null);
      setSelectedAddonIds(initialEntry?.addons.map((a) => a.id) ?? []);
      setQuantity(initialEntry?.quantity ?? 1);
      setInstructions(initialEntry?.specialInstructions ?? "");
    }
  }

  if (!item) return null;

  const activeVariant =
    item.variants.find((v) => v.id === selectedVariantId) ?? null;
  const unitPrice = activeVariant ? activeVariant.price : item.base_price;
  const chosenAddons: CartAddonSelection[] = item.addons
    .filter((a) => selectedAddonIds.includes(a.id) && a.is_available)
    .map((a) => ({ id: a.id, name: a.name, price: a.price }));

  const pricing = calculateLinePricing({
    unitPrice,
    addonsPrices: chosenAddons.map((a) => a.price),
    gstPercent: item.gst_percent,
    quantity,
  });

  function toggleAddon(addonId: string) {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId)
        ? prev.filter((id) => id !== addonId)
        : [...prev, addonId],
    );
  }

  function handleSave() {
    if (!item) return;
    onConfirm({
      menuItemId: item.id,
      name: item.name,
      imageUrl: item.image_url,
      isVeg: item.is_veg,
      gstPercent: item.gst_percent,
      variantId: activeVariant?.id ?? null,
      variantName: activeVariant?.name ?? null,
      unitPrice,
      addons: chosenAddons,
      quantity,
      specialInstructions: instructions.trim(),
    });
    onOpenChange(false);
  }

  const marathiName = getMarathiDishDisplayName(item, tr);
  const marathiDesc = getMarathiDishDescription(item, tr);
  const isThisPlaying = playbackState === "playing" && activeDishId === item.id;
  const isThisPaused = playbackState === "paused" && activeDishId === item.id;
  const isThisLoading = playbackState === "loading" && activeDishId === item.id;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) stop();
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader className="text-left">
          <div className="mb-2 flex h-40 w-full items-center justify-center overflow-hidden rounded-lg bg-muted">
            {item.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.image_url}
                alt={item.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <UtensilsCrossed className="h-10 w-10 text-muted-foreground/50" />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 pr-6">
            <VegIndicator isVeg={item.is_veg} />
            <DialogTitle className="text-lg leading-snug">
              {lang === "mr" ? marathiName : item.name}
            </DialogTitle>
            {marathiName && marathiName !== item.name ? (
              <span className="text-xs font-medium text-muted-foreground">
                ({lang === "mr" ? item.name : marathiName})
              </span>
            ) : null}
            {item.is_recommended ? (
              <Badge variant="secondary" className="text-[11px]">
                {t.chefsPick}
              </Badge>
            ) : null}
          </div>
          <DialogDescription>
            {lang === "mr"
              ? marathiDesc || item.description || ""
              : item.description || marathiDesc || ""}
          </DialogDescription>
        </DialogHeader>

        {/* Marathi Ingredients / Flavour / Preparation Details */}
        {(item.ingredients_mr || item.flavour_mr || item.preparation_mr) && (
          <div className="rounded-xl border bg-muted/30 p-3 space-y-1.5 text-xs">
            {item.ingredients_mr ? (
              <p>
                <span className="font-semibold text-foreground">
                  {lang === "mr" ? "मुख्य साहित्य:" : "Ingredients:"}{" "}
                </span>
                <span className="text-muted-foreground">{item.ingredients_mr}</span>
              </p>
            ) : null}
            {item.flavour_mr ? (
              <p>
                <span className="font-semibold text-foreground">
                  {lang === "mr" ? "चव:" : "Flavour:"}{" "}
                </span>
                <span className="text-muted-foreground">{item.flavour_mr}</span>
              </p>
            ) : null}
            {item.preparation_mr ? (
              <p>
                <span className="font-semibold text-foreground">
                  {lang === "mr" ? "बनवण्याची पद्धत:" : "Preparation:"}{" "}
                </span>
                <span className="text-muted-foreground">{item.preparation_mr}</span>
              </p>
            ) : null}
          </div>
        )}

        {/* Marathi Female Voice Food Assistant */}
        <div className="rounded-xl border border-teal-500/25 bg-gradient-to-r from-teal-500/10 via-amber-500/5 to-card p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white shadow-xs">
                {isThisLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-foreground">
                  {lang === "mr"
                    ? "मराठी फूड असिस्टंट (आवाज)"
                    : "Marathi Female Voice Assistant"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {isThisPlaying
                    ? lang === "mr"
                      ? "पदार्थाची माहिती सुरू आहे..."
                      : "Playing Marathi narration..."
                    : isThisPaused
                      ? lang === "mr"
                        ? "आवाज थांबवला आहे"
                        : "Paused"
                      : lang === "mr"
                        ? "पदार्थाची संपूर्ण माहिती ऐका"
                        : "Listen to dish details in Marathi"}
                </p>
              </div>
            </div>

            {/* Animated Sound-Wave Indicator */}
            {isThisPlaying && (
              <div
                className="flex items-end gap-0.5 h-5 px-1"
                aria-label="Audio playing waveform"
              >
                <span className="w-1 bg-teal-600 rounded-full animate-pulse h-2" />
                <span className="w-1 bg-amber-600 rounded-full animate-bounce h-4" />
                <span className="w-1 bg-teal-600 rounded-full animate-pulse h-5" />
                <span className="w-1 bg-amber-600 rounded-full animate-bounce h-3" />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {!isThisPlaying && !isThisPaused && (
              <Button
                type="button"
                size="xs"
                onClick={() => void play(item.id, marathiScript)}
                disabled={isThisLoading}
                className="bg-teal-600 hover:bg-teal-700 text-white gap-1"
              >
                <Play className="h-3 w-3" />
                {lang === "mr" ? "आवाज सुरू करा" : "Play Voice"}
              </Button>
            )}
            {isThisPlaying && (
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={pause}
                className="gap-1"
              >
                <Pause className="h-3 w-3" />
                {lang === "mr" ? "थांबवा" : "Pause"}
              </Button>
            )}
            {isThisPaused && (
              <Button
                type="button"
                size="xs"
                onClick={resume}
                className="bg-teal-600 hover:bg-teal-700 text-white gap-1"
              >
                <Play className="h-3 w-3" />
                {lang === "mr" ? "पुढे ऐका" : "Resume"}
              </Button>
            )}
            {(isThisPlaying || isThisPaused) && (
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={stop}
                className="gap-1"
              >
                <Square className="h-3 w-3" />
                {lang === "mr" ? "बंद करा" : "Stop"}
              </Button>
            )}
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={() => void play(item.id, marathiScript)}
              disabled={isThisLoading}
              className="gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              {lang === "mr" ? "पुन्हा ऐका" : "Replay"}
            </Button>
          </div>

          {playbackState === "unavailable" && statusMessage && (
            <p className="rounded-md border border-amber-500/30 bg-amber-500/10 p-2 text-[11px] text-amber-900 dark:text-amber-200">
              {statusMessage}
            </p>
          )}
        </div>

        <div className="space-y-5 py-1">
          {item.variants.length > 0 ? (
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t.selectVariant}
              </Label>
              <div className="grid gap-2">
                {item.variants.map((variant) => {
                  const selected = variant.id === selectedVariantId;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={!variant.is_available}
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition ${selected
                          ? "border-amber-600 bg-amber-50/70 ring-1 ring-amber-600 dark:bg-amber-950/30"
                          : "hover:bg-muted/50"
                        } ${!variant.is_available ? "cursor-not-allowed opacity-50" : ""}`}
                    >
                      <span className="font-medium">
                        {tr(variant.name)}
                        {!variant.is_available ? ` (${t.unavailable})` : ""}
                      </span>
                      <span className="font-semibold">{formatINR(variant.price)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {item.addons.length > 0 ? (
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t.optionalAddons}
              </Label>
              <div className="grid gap-2">
                {item.addons.map((addon) => {
                  const checked = selectedAddonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      disabled={!addon.is_available}
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition ${checked
                          ? "border-amber-600 bg-amber-50/70 dark:bg-amber-950/30"
                          : "hover:bg-muted/50"
                        } ${!addon.is_available ? "cursor-not-allowed opacity-50" : ""}`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border text-[10px] ${checked
                              ? "border-amber-600 bg-amber-600 text-white"
                              : "border-muted-foreground/40"
                            }`}
                        >
                          {checked ? "✓" : ""}
                        </span>
                        <span>{tr(addon.name)}</span>
                      </span>
                      <span className="text-muted-foreground">
                        +{formatINR(addon.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="item-notes" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t.specialInstructions}
            </Label>
            <Textarea
              id="item-notes"
              placeholder={t.notePlaceholder}
              maxLength={200}
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="flex-row items-center justify-between gap-3 border-t pt-4">
          <div className="flex items-center gap-2 rounded-lg border px-2 py-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-6 text-center text-sm font-semibold">{quantity}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setQuantity((q) => Math.min(50, q + 1))}
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <Button type="button" className="flex-1 bg-amber-600 hover:bg-amber-700 text-white" onClick={handleSave}>
            {initialEntry ? t.updateItem : t.addToOrder} • {formatINR(pricing.lineSubtotal)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
