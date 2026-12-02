"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Navigation,
  QrCode,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export type VerificationUiState =
  | "verifying_qr"
  | "requesting_permission"
  | "checking_location"
  | "verified"
  | "outside_premises"
  | "permission_denied"
  | "poor_accuracy"
  | "invalid_qr"
  | "session_expired"
  | "unable_to_verify";

interface LocationVerificationGateProps {
  qrToken: string;
  restaurantName: string;
  tableNumber: string;
  initialState?: VerificationUiState;
  onVerified: (expiresAt?: string) => void;
}

const MAX_GPS_ATTEMPTS = 3;
const GPS_TIMEOUT_MS = 15_000;

export function LocationVerificationGate({
  qrToken,
  restaurantName,
  tableNumber,
  initialState = "verifying_qr",
  onVerified,
}: LocationVerificationGateProps) {
  const [state, setState] = useState<VerificationUiState>(initialState);
  const [detailMessage, setDetailMessage] = useState<string | null>(null);
  const [attemptCount, setAttemptCount] = useState(0);
  const startedRef = useRef(false);

  const logSecurityEvent = useCallback(
    async (eventType: "permission_denied" | "location_failed", details: string) => {
      try {
        await fetch("/api/security/log-event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: qrToken, eventType, details }),
        });
      } catch {
        // ignore telemetry errors
      }
    },
    [qrToken],
  );

  const getPositionOnce = useCallback((): Promise<GeolocationPosition> => {
    return new Promise((resolve, reject) => {
      if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
        reject(new Error("GEOLOCATION_UNSUPPORTED"));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: GPS_TIMEOUT_MS,
        maximumAge: 0,
      });
    });
  }, []);

  const runVerification = useCallback(async () => {
    setDetailMessage(null);
    setState("verifying_qr");

    try {
      const resolveRes = await fetch("/api/table/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: qrToken }),
      });

      if (!resolveRes.ok) {
        setState("invalid_qr");
        return;
      }

      const resolveData = (await resolveRes.json()) as {
        requiresLocationVerification?: boolean;
        expiresAt?: string;
      };

      if (!resolveData.requiresLocationVerification) {
        setState("verified");
        onVerified(resolveData.expiresAt);
        return;
      }

      for (let attempt = 1; attempt <= MAX_GPS_ATTEMPTS; attempt++) {
        setAttemptCount(attempt);
        setState("requesting_permission");

        let pos: GeolocationPosition;
        try {
          pos = await getPositionOnce();
        } catch (geoErr) {
          const code =
            typeof geoErr === "object" && geoErr !== null && "code" in geoErr
              ? Number((geoErr as { code: number }).code)
              : 0;

          if (code === 1) {
            setState("permission_denied");
            void logSecurityEvent(
              "permission_denied",
              "Customer denied browser location permission",
            );
            return;
          }

          if (attempt < MAX_GPS_ATTEMPTS) {
            continue;
          }

          setState("unable_to_verify");
          setDetailMessage(
            "GPS signal timed out or location services are turned off on your device.",
          );
          void logSecurityEvent(
            "location_failed",
            "Browser geolocation failed or timed out after retries",
          );
          return;
        }

        setState("checking_location");

        const verifyRes = await fetch("/api/security/verify-location", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            token: qrToken,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          }),
        });

        const verifyData = (await verifyRes.json()) as {
          ok?: boolean;
          code?: string;
          error?: string;
          distanceMeters?: number;
          allowedRadiusMeters?: number;
          accuracyMeters?: number;
          maxAccuracyMeters?: number;
          expiresAt?: string;
        };

        if (verifyRes.ok && verifyData.ok) {
          setState("verified");
          onVerified(verifyData.expiresAt);
          return;
        }

        if (verifyData.code === "INVALID_QR") {
          setState("invalid_qr");
          return;
        }

        if (verifyData.code === "OUTSIDE_PREMISES") {
          setState("outside_premises");
          setDetailMessage(
            verifyData.error ??
              "You appear to be outside the restaurant ordering radius.",
          );
          return;
        }

        if (verifyData.code === "POOR_ACCURACY") {
          if (attempt < MAX_GPS_ATTEMPTS) {
            continue;
          }
          setState("poor_accuracy");
          setDetailMessage(
            verifyData.error ??
              "GPS accuracy is too low. Please enable Precise Location and retry.",
          );
          return;
        }

        setState("unable_to_verify");
        setDetailMessage(
          verifyData.error ?? "Unable to verify your restaurant location.",
        );
        return;
      }
    } catch {
      setState("unable_to_verify");
      setDetailMessage("Network error while verifying your table location.");
    }
  }, [qrToken, getPositionOnce, logSecurityEvent, onVerified]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    if (initialState !== "session_expired") {
      const timer = setTimeout(() => {
        void runVerification();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [initialState, runVerification]);

  const isLoading =
    state === "verifying_qr" ||
    state === "requesting_permission" ||
    state === "checking_location";

  const statusMeta: Record<
    VerificationUiState,
    { title: string; subtitle: string; icon: typeof ShieldCheck; tone: string }
  > = {
    verifying_qr: {
      title: "Verifying QR code...",
      subtitle: "Validating your printed dining table QR token.",
      icon: QrCode,
      tone: "text-amber-600 bg-amber-500/10",
    },
    requesting_permission: {
      title: "Requesting location permission...",
      subtitle:
        attemptCount > 1
          ? `Obtaining precise GPS reading (Attempt ${attemptCount} of ${MAX_GPS_ATTEMPTS})...`
          : "Please allow location access when prompted by your browser.",
      icon: Navigation,
      tone: "text-teal-600 bg-teal-500/10",
    },
    checking_location: {
      title: "Checking your restaurant location...",
      subtitle: "Confirming you are physically seated at the restaurant.",
      icon: MapPin,
      tone: "text-teal-600 bg-teal-500/10",
    },
    verified: {
      title: "Location verified successfully.",
      subtitle: "Opening your table menu...",
      icon: CheckCircle2,
      tone: "text-emerald-600 bg-emerald-500/10",
    },
    outside_premises: {
      title: "You are outside the restaurant premises.",
      subtitle:
        detailMessage ??
        "Table QR ordering is only available when dining inside the restaurant.",
      icon: ShieldAlert,
      tone: "text-rose-600 bg-rose-500/10",
    },
    permission_denied: {
      title: "Location permission denied.",
      subtitle:
        "We need your device location to confirm you are at the restaurant before enabling orders.",
      icon: AlertTriangle,
      tone: "text-amber-600 bg-amber-500/10",
    },
    poor_accuracy: {
      title: "GPS accuracy is insufficient.",
      subtitle:
        detailMessage ??
        "Please turn on Precise Location (High Accuracy) and retry.",
      icon: AlertTriangle,
      tone: "text-amber-600 bg-amber-500/10",
    },
    invalid_qr: {
      title: "Invalid or inactive QR code.",
      subtitle:
        "This QR stand is disabled or has been regenerated. Please scan the latest QR code on your table.",
      icon: QrCode,
      tone: "text-rose-600 bg-rose-500/10",
    },
    session_expired: {
      title: "Your ordering session has expired.",
      subtitle:
        "For table security, please verify your location again to continue ordering.",
      icon: Clock,
      tone: "text-amber-600 bg-amber-500/10",
    },
    unable_to_verify: {
      title: "Unable to verify your location.",
      subtitle:
        detailMessage ??
        "Please ensure GPS/Location Services are turned on and try again.",
      icon: AlertTriangle,
      tone: "text-rose-600 bg-rose-500/10",
    },
  };

  const current = statusMeta[state];
  const Icon = current.icon;

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center px-4 py-8">
      <Card className="w-full border-teal-500/25 shadow-lg">
        <CardHeader className="text-center space-y-3 pb-3">
          <div className="flex items-center justify-center gap-2">
            <Badge variant="outline" className="border-amber-500/40 text-xs">
              {restaurantName}
            </Badge>
            <Badge className="bg-amber-600 text-white text-xs">
              Table {tableNumber}
            </Badge>
          </div>
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${current.tone}`}
          >
            {isLoading ? (
              <Loader2 className="h-7 w-7 animate-spin" />
            ) : (
              <Icon className="h-7 w-7" />
            )}
          </div>
          <CardTitle className="text-lg leading-snug">{current.title}</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4 text-center">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {current.subtitle}
          </p>

          {(state === "permission_denied" ||
            state === "poor_accuracy" ||
            state === "unable_to_verify") && (
            <div className="rounded-lg border bg-muted/40 p-3 text-left text-xs text-muted-foreground space-y-1.5">
              <p className="font-semibold text-foreground">
                How to enable Precise Location:
              </p>
              <p>
                • <strong>Android (Chrome):</strong> Tap the lock/tune icon in
                the address bar → Permissions → Location → Allow &amp; enable
                Precise.
              </p>
              <p>
                • <strong>iPhone (Safari):</strong> Settings → Privacy &amp;
                Security → Location Services → Safari Websites → While Using +
                Precise Location.
              </p>
            </div>
          )}

          {!isLoading && state !== "verified" && state !== "invalid_qr" && (
            <Button
              type="button"
              onClick={() => void runVerification()}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Retry Location
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
