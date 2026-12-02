"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  Flame,
  Search,
  Sparkles,
  UtensilsCrossed,
  Volume2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { VegIndicator } from "@/components/customer/VegIndicator";
import { WifiDialogButton } from "@/components/customer/WifiDialogButton";
import { CallWaiterButton } from "@/components/customer/CallWaiterButton";
import { FoodDetailDialog } from "@/components/customer/FoodDetailDialog";
import { LocationVerificationGate } from "@/components/customer/LocationVerificationGate";
import { type CustomerTab } from "@/components/customer/CustomerBottomNav";
import { CustomerMenuSplash } from "@/components/customer/CustomerMenuSplash";
import { useWelcomeVoiceNote } from "@/hooks/useWelcomeVoiceNote";
import { CartTabView } from "@/components/customer/tabs/CartTabView";
import { TrackTabView } from "@/components/customer/tabs/TrackTabView";
import { BillTabView } from "@/components/customer/tabs/BillTabView";
import { ServiceTabView } from "@/components/customer/tabs/ServiceTabView";
import { useCartStore } from "@/hooks/useCartStore";
import { formatINR } from "@/services/pricing";
import { useLanguage } from "@/hooks/useLanguage";
import { useMenuTranslations } from "@/hooks/useMenuTranslations";
import { stopAllMarathiFoodVoices } from "@/hooks/useMarathiFoodVoice";
import {
  getMarathiDishDescription,
  getMarathiDishDisplayName,
} from "@/lib/i18n/marathi-voice";
import {
  buildTabUrl,
  extractCustomerNavState,
  parseTabFromSearch,
} from "@/lib/navigation/customer-history";
import type {
  CustomerMenuCatalog,
  MenuItemWithOptions,
  ResolvedTableInfo,
} from "@/services/customer-menu";
import { toast } from "sonner";

interface CustomerMenuViewProps {
  qrToken: string;
  table: ResolvedTableInfo;
  catalog: CustomerMenuCatalog;
  gpsVerificationEnabled?: boolean;
  initialLocationVerified?: boolean;
}

export function CustomerMenuView({
  qrToken,
  table,
  catalog,
  gpsVerificationEnabled = false,
  initialLocationVerified = true,
}: CustomerMenuViewProps) {
  const [splashFinished, setSplashFinished] = useState(false);
  const [activeTab, setActiveTab] = useState<CustomerTab>("menu");
  const historyInitializedRef = useRef(false);
  const { lang, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [dietFilter, setDietFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [activeItem, setActiveItem] = useState<MenuItemWithOptions | null>(null);
  const [autoPlayVoice, setAutoPlayVoice] = useState(false);
  const [playingDishId, setPlayingDishId] = useState<string | null>(null);
  const [locationVerified, setLocationVerified] = useState(
    !gpsVerificationEnabled || initialLocationVerified,
  );
  const [sessionExpired, setSessionExpired] = useState(false);
  const [sessionReady, setSessionReady] = useState(
    !gpsVerificationEnabled || initialLocationVerified,
  );

  // Atomic selectors from Zustand store
  const setTableContext = useCartStore((s) => s.setTableContext);
  const addItem = useCartStore((s) => s.addItem);

  // Keep welcome voice note active in background without displaying the button
  useWelcomeVoiceNote();

  // Initialize browser history state & handle Android back / edge-swipe / forward
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!historyInitializedRef.current) {
      historyInitializedRef.current = true;
      const initialTab = parseTabFromSearch(window.location.search);
      if (initialTab !== "menu") {
        setTimeout(() => setActiveTab(initialTab), 0);
      }
      const existingNav = extractCustomerNavState(window.history.state);
      if (!existingNav) {
        window.history.replaceState(
          {
            ...(window.history.state ?? {}),
            __restivoNav: { tab: initialTab, dishId: null },
          },
          "",
          window.location.href,
        );
      }
    }

    const handlePopState = (event: PopStateEvent) => {
      const nav = extractCustomerNavState(event.state);
      const nextTab = nav?.tab ?? parseTabFromSearch(window.location.search);
      setActiveTab(nextTab);

      if (nextTab !== "menu") {
        stopAllMarathiFoodVoices();
        setPlayingDishId(null);
      }

      if (nav?.dishId) {
        const found = catalog.items.find((it) => it.id === nav.dishId) ?? null;
        setAutoPlayVoice(false);
        setActiveItem(found);
      } else {
        setActiveItem(null);
        stopAllMarathiFoodVoices();
        setPlayingDishId(null);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [catalog.items]);

  const navigateTab = useCallback(
    (nextTab: CustomerTab) => {
      if (nextTab === activeTab && !activeItem) return;
      if (nextTab !== "menu") {
        stopAllMarathiFoodVoices();
        setPlayingDishId(null);
      }
      setActiveItem(null);
      setActiveTab(nextTab);
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("restivo-customer-tab-sync", { detail: nextTab }),
        );
      }

      if (typeof window !== "undefined") {
        const currentNav = extractCustomerNavState(window.history.state);
        if (currentNav?.tab === nextTab && !currentNav.dishId) return;
        const nextUrl = buildTabUrl(window.location.href, nextTab);
        window.history.pushState(
          {
            ...(window.history.state ?? {}),
            __restivoNav: { tab: nextTab, dishId: null },
          },
          "",
          nextUrl,
        );
      }
    },
    [activeTab, activeItem],
  );

  const openDishModal = useCallback(
    (item: MenuItemWithOptions, withVoice: boolean) => {
      setAutoPlayVoice(withVoice);
      setActiveItem(item);
      if (typeof window !== "undefined") {
        const currentNav = extractCustomerNavState(window.history.state);
        if (currentNav?.dishId !== item.id) {
          window.history.pushState(
            {
              ...(window.history.state ?? {}),
              __restivoNav: { tab: "menu", dishId: item.id },
            },
            "",
            window.location.href,
          );
        }
      }
    },
    [],
  );

  const closeDishModal = useCallback(() => {
    stopAllMarathiFoodVoices();
    setPlayingDishId(null);
    if (typeof window !== "undefined") {
      const currentNav = extractCustomerNavState(window.history.state);
      if (currentNav?.dishId) {
        // Pop the modal history entry so Android back stays synchronized
        window.history.back();
        return;
      }
    }
    setActiveItem(null);
  }, []);

  // Listen for tab selections from the persistent layout bottom navigation bar
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleTabSelect = (e: Event) => {
      if (e instanceof CustomEvent && typeof e.detail === "string") {
        navigateTab(e.detail as CustomerTab);
      }
    };
    window.addEventListener("restivo-customer-tab-select", handleTabSelect);
    return () => {
      window.removeEventListener("restivo-customer-tab-select", handleTabSelect);
    };
  }, [navigateTab]);

  // Set table context and ensure session cookie / verification
  useEffect(() => {
    const path = qrToken ? `/menu/${qrToken}` : "/menu";
    setTableContext(table.id, table.table_number, path);
    if (!qrToken) return;

    let cancelled = false;
    if (gpsVerificationEnabled) {
      if (locationVerified) {
        fetch("/api/security/verify-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: qrToken }),
        })
          .then(async (res) => {
            if (cancelled) return;
            if (res.ok) {
              setSessionReady(true);
            } else {
              const data = (await res.json().catch(() => ({}))) as {
                reason?: string;
              };
              setSessionExpired(data.reason === "session_expired");
              setLocationVerified(false);
              setSessionReady(false);
            }
          })
          .catch(() => {
            // keep current state on transient network errors
          });
      }
      return () => {
        cancelled = true;
      };
    }

    fetch("/api/table/resolve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: qrToken }),
    })
      .then((res) => {
        if (!cancelled && res.ok) setSessionReady(true);
      })
      .catch(() => {
        // Safe retry on checkout
      });

    return () => {
      cancelled = true;
    };
  }, [
    qrToken,
    table.id,
    table.table_number,
    setTableContext,
    gpsVerificationEnabled,
    locationVerified,
  ]);

  const translatableTexts = useMemo(() => {
    const list: string[] = [];
    if (catalog.restaurant.description) list.push(catalog.restaurant.description);
    if (table.label) list.push(table.label);
    for (const cat of catalog.categories) {
      if (cat.name) list.push(cat.name);
    }
    for (const item of catalog.items) {
      if (item.name) list.push(item.name);
      if (item.description) list.push(item.description);
      for (const v of item.variants) {
        if (v.name) list.push(v.name);
      }
      for (const a of item.addons) {
        if (a.name) list.push(a.name);
      }
    }
    return list;
  }, [catalog, table.label]);

  const tr = useMenuTranslations(translatableTexts, lang);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.items.filter((item) => {
      if (selectedCategory !== "all" && item.category_id !== selectedCategory) {
        return false;
      }
      if (dietFilter === "veg" && item.is_veg !== true) {
        return false;
      }
      if (dietFilter === "non-veg" && item.is_veg !== false) {
        return false;
      }
      if (q) {
        const hay =
          `${item.name} ${item.description ?? ""} ${tr(item.name)} ${item.description ? tr(item.description) : ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catalog.items, selectedCategory, dietFilter, searchQuery, tr]);

  function openDishWithVoice(item: MenuItemWithOptions) {
    openDishModal(item, lang === "mr");
  }

  function handleQuickAdd(e: React.MouseEvent, item: MenuItemWithOptions) {
    e.stopPropagation();
    if (!item.is_available || item.stock_qty === 0 || !catalog.restaurant.is_open) return;

    // Do not trigger voice playback when customer clicks + Add
    if (item.variants.length > 0 || item.addons.length > 0) {
      openDishModal(item, false);
      return;
    }

    addItem({
      menuItemId: item.id,
      name: item.name,
      imageUrl: item.image_url,
      isVeg: item.is_veg,
      gstPercent: item.gst_percent,
      variantId: null,
      variantName: null,
      unitPrice: item.base_price,
      addons: [],
      quantity: 1,
      specialInstructions: "",
    });
    const displayName =
      lang === "mr" ? getMarathiDishDisplayName(item, tr) : item.name;
    toast.success(`${t.added}: ${displayName}`);
  }

  if (gpsVerificationEnabled && !locationVerified && qrToken) {
    return (
      <LocationVerificationGate
        qrToken={qrToken}
        restaurantName={catalog.restaurant.name}
        tableNumber={table.table_number}
        initialState={sessionExpired ? "session_expired" : "verifying_qr"}
        onVerified={() => {
          setLocationVerified(true);
          setSessionExpired(false);
          setSessionReady(true);
        }}
      />
    );
  }

  return (
    <>
      {!splashFinished && (
        <CustomerMenuSplash
          restaurantName={catalog.restaurant.name}
          logoUrl={catalog.restaurant.logo_url}
          tableNumber={table.table_number}
          lang={lang}
          onFinished={() => setSplashFinished(true)}
        />
      )}

      <div
        className={`space-y-5 pb-28 sm:pb-32 transition-opacity duration-700 ease-out ${
          splashFinished ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
      {/* Restaurant Banner & Locked Table Bar (Always visible at top) */}
      <Card className="border-amber-500/25 bg-gradient-to-br from-amber-50/80 via-card to-card dark:from-amber-950/20">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">
                {catalog.restaurant.name}
              </h1>
              <Badge className="bg-amber-600 text-white hover:bg-amber-600">
                {table.table_number.toLowerCase().startsWith(t.table.toLowerCase())
                  ? table.table_number
                  : `${t.table} ${table.table_number}`}
              </Badge>
              {!catalog.restaurant.is_open ? (
                <Badge variant="destructive">{t.kitchenClosed}</Badge>
              ) : null}
            </div>
            {catalog.restaurant.description ? (
              <p className="text-xs text-muted-foreground">
                {tr(catalog.restaurant.description)}
              </p>
            ) : null}
            {table.label ? (
              <p className="text-[11px] text-muted-foreground">
                {lang === "mr" ? "नेमलेले:" : "Assigned:"} {tr(table.label)}
                {sessionReady
                  ? lang === "mr"
                    ? " • सत्यापित QR सत्र"
                    : " • Verified QR session"
                  : ""}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
            <CallWaiterButton tableNumber={table.table_number} />
            <WifiDialogButton />
          </div>
        </CardContent>
      </Card>

      {/* TAB 1: MENU VIEW */}
      {activeTab === "menu" && (
        <div className="space-y-5 animate-in fade-in-50 duration-200">
          {/* Search Bar */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder={t.searchPlaceholder}
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Category & Diet Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <Button
              type="button"
              size="sm"
              variant={selectedCategory === "all" && dietFilter === "all" ? "default" : "outline"}
              onClick={() => {
                setSelectedCategory("all");
                setDietFilter("all");
              }}
              className="shrink-0 rounded-full"
            >
              {t.allDishes} ({catalog.items.length})
            </Button>
            <Button
              type="button"
              size="sm"
              variant={dietFilter === "veg" ? "default" : "outline"}
              onClick={() => setDietFilter((prev) => (prev === "veg" ? "all" : "veg"))}
              className={`shrink-0 rounded-full gap-1.5 transition-all ${
                dietFilter === "veg"
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 shadow-xs"
                  : "border-emerald-600/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/10"
              }`}
            >
              <VegIndicator isVeg={true} />
              <span>{t.vegOnly}</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant={dietFilter === "non-veg" ? "default" : "outline"}
              onClick={() => setDietFilter((prev) => (prev === "non-veg" ? "all" : "non-veg"))}
              className={`shrink-0 rounded-full gap-1.5 transition-all ${
                dietFilter === "non-veg"
                  ? "bg-rose-600 hover:bg-rose-700 text-white border-rose-600 shadow-xs"
                  : "border-rose-600/40 text-rose-800 dark:text-rose-300 hover:bg-rose-500/10"
              }`}
            >
              <VegIndicator isVeg={false} />
              <span>{t.nonVegOnly}</span>
            </Button>
            {catalog.categories.map((cat) => (
              <Button
                key={cat.id}
                type="button"
                size="sm"
                variant={selectedCategory === cat.id ? "default" : "outline"}
                onClick={() => setSelectedCategory(cat.id)}
                className="shrink-0 rounded-full"
              >
                {tr(cat.name)}
              </Button>
            ))}
          </div>

          {/* Menu Grid */}
          {filteredItems.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                {lang === "mr"
                  ? "तुमच्या शोधाशी जुळणारे पदार्थ आढळले नाहीत."
                  : "No dishes match your current search or filter."}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {filteredItems.map((item, idx) => {
                const soldOut = !item.is_available || item.stock_qty === 0;
                const isPlayingCard = playingDishId === item.id;
                const displayDishName =
                  lang === "mr" ? getMarathiDishDisplayName(item, tr) : item.name;
                const displayDishDesc =
                  lang === "mr"
                    ? getMarathiDishDescription(item, tr)
                    : item.description ?? "";
                const startingPrice =
                  item.variants.length > 0
                    ? Math.min(...item.variants.map((v) => v.price))
                    : item.base_price;

                return (
                  <Card
                    key={item.id}
                    onClick={() => openDishWithVoice(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openDishWithVoice(item);
                      }
                    }}
                    className={`cursor-pointer overflow-hidden transition ${
                      isPlayingCard
                        ? "border-teal-600 ring-2 ring-teal-500/30 shadow-md"
                        : soldOut
                          ? "opacity-65"
                          : "hover:border-amber-500/40"
                    }`}
                  >
                    <CardContent className="flex gap-3.5 p-3.5">
                      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {item.image_url ? (
                          <Image
                            src={item.image_url}
                            alt={item.name}
                            fill
                            sizes="96px"
                            loading={idx < 4 ? "eager" : "lazy"}
                            priority={idx < 4}
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                            <UtensilsCrossed className="h-7 w-7" />
                          </div>
                        )}
                        {soldOut ? (
                          <span className="absolute inset-x-1 bottom-1 rounded bg-slate-900/85 px-1.5 py-0.5 text-center text-[10px] font-semibold text-white">
                            {t.soldOut}
                          </span>
                        ) : null}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <VegIndicator isVeg={item.is_veg} />
                              <h2 className="truncate text-sm font-semibold">
                                {displayDishName}
                              </h2>
                            </div>
                            {isPlayingCard ? (
                              <Badge className="shrink-0 gap-1 bg-teal-600 text-white text-[10px]">
                                <Volume2 className="h-2.5 w-2.5 animate-pulse" />
                                {lang === "mr" ? "सुरू..." : "Playing"}
                              </Badge>
                            ) : null}
                          </div>

                          <div className="mt-1 flex flex-wrap gap-1">
                            {item.is_recommended ? (
                              <Badge variant="secondary" className="gap-1 px-1.5 py-0 text-[10px]">
                                <Sparkles className="h-2.5 w-2.5 text-amber-600" />
                                {lang === "mr" ? "शिफारस केलेले" : "Recommended"}
                              </Badge>
                            ) : null}
                            {item.is_popular ? (
                              <Badge variant="secondary" className="gap-1 px-1.5 py-0 text-[10px]">
                                <Flame className="h-2.5 w-2.5 text-rose-600" />
                                {lang === "mr" ? "लोकप्रिय" : "Popular"}
                              </Badge>
                            ) : null}
                          </div>

                          {displayDishDesc ? (
                            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                              {displayDishDesc}
                            </p>
                          ) : null}
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div>
                            <span className="text-sm font-bold">
                              {item.variants.length > 0 ? `${t.from} ` : ""}
                              {formatINR(startingPrice)}
                            </span>
                            {item.variants.length > 0 || item.addons.length > 0 ? (
                              <p className="text-[10px] text-muted-foreground">
                                {t.customizable}
                              </p>
                            ) : null}
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            disabled={soldOut || !catalog.restaurant.is_open}
                            onClick={(e) => handleQuickAdd(e, item)}
                            className="bg-amber-600 text-white hover:bg-amber-700"
                          >
                            {soldOut ? t.soldOut : t.add}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CART VIEW */}
      {activeTab === "cart" && (
        <CartTabView
          tableNumber={table.table_number}
          lang={lang}
          onBackToMenu={() => navigateTab("menu")}
        />
      )}

      {/* TAB 3: TRACK VIEW */}
      {activeTab === "track" && (
        <TrackTabView
          tableNumber={table.table_number}
          qrToken={qrToken}
          lang={lang}
          onExploreMenu={() => navigateTab("menu")}
        />
      )}

      {/* TAB 4: BILL VIEW */}
      {activeTab === "bill" && (
        <BillTabView
          tableNumber={table.table_number}
          qrToken={qrToken}
          lang={lang}
          onExploreMenu={() => navigateTab("menu")}
        />
      )}

      {/* TAB 5: SERVICE (BELL) VIEW */}
      {activeTab === "service" && (
        <ServiceTabView
          tableNumber={table.table_number}
          qrToken={qrToken}
          lang={lang}
        />
      )}

      {/* Food Customization Modal */}
      <FoodDetailDialog
        item={activeItem}
        open={Boolean(activeItem)}
        translateText={tr}
        autoPlayVoice={autoPlayVoice}
        onPlayingDishChange={setPlayingDishId}
        onOpenChange={(open) => {
          if (!open) {
            closeDishModal();
          }
        }}
        onConfirm={(entry) => {
          addItem(entry);
          toast.success(`${t.added}: ${tr(entry.name)}`);
        }}
      />
    </div>
    </>
  );
}
