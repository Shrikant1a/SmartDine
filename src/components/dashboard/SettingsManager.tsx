"use client";

import { useState } from "react";
import { Crosshair, Loader2, MapPin, Save, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAdminLanguage } from "@/hooks/useLanguage";
import type { Restaurant } from "@/types/database";
import { toast } from "sonner";

export function SettingsManager({
  restaurant,
  children,
}: {
  restaurant: Restaurant;
  children?: React.ReactNode;
}) {
  const { t } = useAdminLanguage();
  const [name, setName] = useState(restaurant.name);
  const [description, setDescription] = useState(restaurant.description ?? "");
  const [address, setAddress] = useState(restaurant.address ?? "");
  const [phone, setPhone] = useState(restaurant.phone ?? "");
  const [logoUrl, setLogoUrl] = useState(restaurant.logo_url ?? "");
  const [gstNumber, setGstNumber] = useState(restaurant.gst_number ?? "");
  const [defaultGstPercent, setDefaultGstPercent] = useState(
    String(restaurant.default_gst_percent),
  );
  const [serviceChargePercent, setServiceChargePercent] = useState(
    String(restaurant.service_charge_percent),
  );
  const [wifiSsid, setWifiSsid] = useState(restaurant.wifi_ssid ?? "");
  const [wifiPassword, setWifiPassword] = useState(restaurant.wifi_password ?? "");
  const [googleReviewUrl, setGoogleReviewUrl] = useState(
    restaurant.google_review_url ?? "",
  );
  const [ownerWhatsapp, setOwnerWhatsapp] = useState(
    restaurant.owner_whatsapp ?? "",
  );
  const [kitchenWhatsapp, setKitchenWhatsapp] = useState(
    restaurant.kitchen_whatsapp ?? "",
  );
  const [isOpen, setIsOpen] = useState(restaurant.is_open);
  const [latitude, setLatitude] = useState(
    restaurant.latitude !== null && restaurant.latitude !== undefined
      ? String(restaurant.latitude)
      : "",
  );
  const [longitude, setLongitude] = useState(
    restaurant.longitude !== null && restaurant.longitude !== undefined
      ? String(restaurant.longitude)
      : "",
  );
  const [allowedRadiusMeters, setAllowedRadiusMeters] = useState(
    String(restaurant.allowed_radius_meters ?? 50),
  );
  const [maxGpsAccuracyMeters, setMaxGpsAccuracyMeters] = useState(
    String(restaurant.max_gps_accuracy_meters ?? 30),
  );
  const [sessionExpiryMinutes, setSessionExpiryMinutes] = useState(
    String(restaurant.session_expiry_minutes ?? 30),
  );
  const [gpsVerificationEnabled, setGpsVerificationEnabled] = useState(
    Boolean(restaurant.gps_verification_enabled),
  );
  const [capturingGps, setCapturingGps] = useState(false);
  const [saving, setSaving] = useState(false);

  function handleCaptureCurrentLocation() {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      toast.error("Browser geolocation is not supported on this device.");
      return;
    }
    setCapturingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6));
        setLongitude(pos.coords.longitude.toFixed(6));
        setCapturingGps(false);
        toast.success(
          `Captured location (±${Math.round(pos.coords.accuracy)}m accuracy)`,
        );
      },
      (err) => {
        setCapturingGps(false);
        toast.error(
          err.message ||
            "Could not capture current location. Please allow location permission.",
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const parsedLat = latitude.trim() ? Number(latitude.trim()) : null;
    const parsedLng = longitude.trim() ? Number(longitude.trim()) : null;

    if (
      gpsVerificationEnabled &&
      (parsedLat === null ||
        parsedLng === null ||
        Number.isNaN(parsedLat) ||
        Number.isNaN(parsedLng))
    ) {
      toast.error(
        "Please enter or capture valid restaurant latitude & longitude before enabling GPS verification.",
      );
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          address,
          phone,
          logoUrl,
          gstNumber,
          defaultGstPercent: !isNaN(Number(defaultGstPercent)) ? Number(defaultGstPercent) : 0,
          serviceChargePercent: Number(serviceChargePercent) || 0,
          wifiSsid,
          wifiPassword,
          googleReviewUrl,
          ownerWhatsapp,
          kitchenWhatsapp,
          isOpen,
          latitude: parsedLat,
          longitude: parsedLng,
          allowedRadiusMeters: Number(allowedRadiusMeters) || 50,
          maxGpsAccuracyMeters: Number(maxGpsAccuracyMeters) || 30,
          sessionExpiryMinutes: Number(sessionExpiryMinutes) || 30,
          gpsVerificationEnabled,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save settings");
        return;
      }
      toast.success("Restaurant settings saved");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <form
        id="restaurant-settings-form"
        onSubmit={handleSave}
        className="space-y-6"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.settingsTitle}</h1>
          <p className="text-sm text-muted-foreground">{t.settingsDesc}</p>
        </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">General &amp; Branding</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="rName">Restaurant Name</Label>
              <Input
                id="rName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rPhone">Phone</Label>
              <Input
                id="rPhone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rDesc">Description</Label>
            <Textarea
              id="rDesc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="rAddr">Address</Label>
              <Input
                id="rAddr"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rLogo">Logo URL</Label>
              <Input
                id="rLogo"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 pt-1 text-sm font-medium">
            <input
              type="checkbox"
              checked={isOpen}
              onChange={(e) => setIsOpen(e.target.checked)}
            />
            Restaurant Open for Customer QR Ordering
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Taxes &amp; Charges</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="rGstNum">GSTIN Number</Label>
            <Input
              id="rGstNum"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rGstPct">Default GST %</Label>
            <Input
              id="rGstPct"
              type="number"
              step="0.5"
              value={defaultGstPercent}
              onChange={(e) => setDefaultGstPercent(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rSvcPct">Service Charge %</Label>
            <Input
              id="rSvcPct"
              type="number"
              step="0.5"
              value={serviceChargePercent}
              onChange={(e) => setServiceChargePercent(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Guest Wi-Fi, WhatsApp &amp; Reviews</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="wSsid">Guest Wi-Fi SSID</Label>
            <Input
              id="wSsid"
              value={wifiSsid}
              onChange={(e) => setWifiSsid(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="wPass">Guest Wi-Fi Password</Label>
            <Input
              id="wPass"
              value={wifiPassword}
              onChange={(e) => setWifiPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="oWa">Owner WhatsApp (+91...)</Label>
            <Input
              id="oWa"
              value={ownerWhatsapp}
              onChange={(e) => setOwnerWhatsapp(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="kWa">Kitchen WhatsApp (+91...)</Label>
            <Input
              id="kWa"
              value={kitchenWhatsapp}
              onChange={(e) => setKitchenWhatsapp(e.target.value)}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="gRev">Google Review Link</Label>
            <Input
              id="gRev"
              value={googleReviewUrl}
              onChange={(e) => setGoogleReviewUrl(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-base">
                  Restaurant Location Security (GPS)
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Restrict QR table ordering to customers physically near the restaurant.
                </p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={capturingGps}
              onClick={handleCaptureCurrentLocation}
              className="gap-1.5"
            >
              {capturingGps ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Crosshair className="h-3.5 w-3.5 text-teal-600" />
              )}
              Capture Current Location
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-center justify-between gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/30">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0" />
              <div>
                <p className="text-sm font-medium">
                  Enable GPS Location Verification
                </p>
                <p className="text-xs text-muted-foreground">
                  When enabled, customers must verify they are within the allowed radius after scanning a table QR code.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={gpsVerificationEnabled}
              onChange={(e) => setGpsVerificationEnabled(e.target.checked)}
              className="h-4 w-4 accent-teal-600"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="rLat">Restaurant Latitude</Label>
              <Input
                id="rLat"
                type="number"
                step="any"
                placeholder="e.g. 19.076090"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rLng">Restaurant Longitude</Label>
              <Input
                id="rLng"
                type="number"
                step="any"
                placeholder="e.g. 72.877426"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="rRadius">Allowed Radius (metres)</Label>
              <Input
                id="rRadius"
                type="number"
                min={10}
                max={5000}
                value={allowedRadiusMeters}
                onChange={(e) => setAllowedRadiusMeters(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rAccuracy">Max GPS Accuracy (metres)</Label>
              <Input
                id="rAccuracy"
                type="number"
                min={5}
                max={500}
                value={maxGpsAccuracyMeters}
                onChange={(e) => setMaxGpsAccuracyMeters(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rSessExp">Session Expiry (minutes)</Label>
              <Input
                id="rSessExp"
                type="number"
                min={5}
                max={480}
                value={sessionExpiryMinutes}
                onChange={(e) => setSessionExpiryMinutes(e.target.value)}
              />
            </div>
          </div>

          <p className="text-[11px] text-muted-foreground">
            Note: Browser GPS verification acts as a location-based access control layer for permanent table QR codes. Client-side GPS readings can still be spoofed on rooted/developer devices.
          </p>
        </CardContent>
      </Card>
      </form>

      {children}

      <div>
        <Button type="submit" form="restaurant-settings-form" disabled={saving}>
          {saving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          {t.saveSettings}
        </Button>
      </div>
    </div>
  );
}
