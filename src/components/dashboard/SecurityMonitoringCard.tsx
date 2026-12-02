"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  QrCode,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LocationSecurityLog } from "@/types/database";

interface SecurityMonitoringData {
  config: {
    gpsVerificationEnabled: boolean;
    allowedRadiusMeters: number;
    maxGpsAccuracyMeters: number;
    sessionExpiryMinutes: number;
  };
  summary: {
    successfulVerifications: number;
    failedVerifications: number;
    blockedExternalAttempts: number;
    invalidQrAttempts: number;
    expiredSessions: number;
  };
  tableActivity: Array<{
    tableNumber: string;
    verifiedCount: number;
    blockedCount: number;
    lastActivityAt: string;
  }>;
  recentEvents: LocationSecurityLog[];
}

export function SecurityMonitoringCard() {
  const [data, setData] = useState<SecurityMonitoringData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSecurity = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/security", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as SecurityMonitoringData;
        setData(json);
      }
    } catch {
      // ignore background load errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/security", { cache: "no-store" })
      .then(async (res) => {
        if (!cancelled && res.ok) {
          const json = (await res.json()) as SecurityMonitoringData;
          setData(json);
        }
      })
      .catch(() => {
        // ignore background load errors
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data && loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Loading QR &amp; GPS security telemetry...
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  return (
    <Card>
      <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-base">
              QR &amp; GPS Security Monitoring
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Radius: {data.config.allowedRadiusMeters}m • Max Accuracy:{" "}
              {data.config.maxGpsAccuracyMeters}m • Session:{" "}
              {data.config.sessionExpiryMinutes}m
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={data.config.gpsVerificationEnabled ? "default" : "secondary"}
            className={
              data.config.gpsVerificationEnabled
                ? "bg-emerald-600 text-white"
                : ""
            }
          >
            {data.config.gpsVerificationEnabled
              ? "GPS Security Active"
              : "GPS Verification Off"}
          </Badge>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void loadSecurity()}
            disabled={loading}
          >
            <RefreshCw
              className={`mr-1.5 h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-5">
          <div className="rounded-lg border bg-emerald-500/5 p-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Verified</span>
            </div>
            <p className="mt-1 text-xl font-bold">
              {data.summary.successfulVerifications}
            </p>
          </div>

          <div className="rounded-lg border bg-amber-500/5 p-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              <span>Failed Checks</span>
            </div>
            <p className="mt-1 text-xl font-bold">
              {data.summary.failedVerifications}
            </p>
          </div>

          <div className="rounded-lg border bg-rose-500/5 p-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldAlert className="h-3.5 w-3.5 text-rose-600" />
              <span>Blocked Outside</span>
            </div>
            <p className="mt-1 text-xl font-bold">
              {data.summary.blockedExternalAttempts}
            </p>
          </div>

          <div className="rounded-lg border bg-muted/40 p-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <QrCode className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
              <span>Invalid QR</span>
            </div>
            <p className="mt-1 text-xl font-bold">
              {data.summary.invalidQrAttempts}
            </p>
          </div>

          <div className="rounded-lg border bg-muted/40 p-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
              <span>Expired Sessions</span>
            </div>
            <p className="mt-1 text-xl font-bold">
              {data.summary.expiredSessions}
            </p>
          </div>
        </div>

        {data.tableActivity.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Table-wise Verification Activity
            </h4>
            <div className="grid gap-2 sm:grid-cols-3">
              {data.tableActivity.map((row) => (
                <div
                  key={row.tableNumber}
                  className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold">Table {row.tableNumber}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {new Date(row.lastActivityAt).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="text-emerald-600 border-emerald-500/30">
                      {row.verifiedCount} ok
                    </Badge>
                    {row.blockedCount > 0 ? (
                      <Badge variant="outline" className="text-rose-600 border-rose-500/30">
                        {row.blockedCount} blocked
                      </Badge>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Recent Security Events
          </h4>
          {data.recentEvents.length === 0 ? (
            <p className="rounded-lg border border-dashed py-6 text-center text-xs text-muted-foreground">
              No location security events recorded yet.
            </p>
          ) : (
            <div className="divide-y rounded-lg border">
              {data.recentEvents.slice(0, 8).map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span className="font-mono font-semibold">
                      {ev.event_type}
                    </span>
                    {ev.table_number ? (
                      <Badge variant="secondary" className="text-[10px]">
                        Table {ev.table_number}
                      </Badge>
                    ) : null}
                    {typeof ev.distance_meters === "number" ? (
                      <span className="text-muted-foreground">
                        ({Math.round(ev.distance_meters)}m)
                      </span>
                    ) : null}
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {new Date(ev.created_at).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
