"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  History,
  Loader2,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_NOTIFICATION_TEMPLATE } from "@/lib/notifications/template";
import { toast } from "sonner";

type SmsProvider = "twilio" | "msg91" | "fast2sms" | "webhook";

interface NotificationSettingsState {
  restaurantName: string;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
  smsProvider: SmsProvider;
  smsSenderId: string;
  smsDltTemplateId: string;
  smsWebhookUrl: string;
  hasSmsApiKey: boolean;
  hasSmsApiSecret: boolean;
  whatsappBusinessName: string;
  whatsappPhoneNumberId: string;
  hasWhatsappAccessToken: boolean;
  whatsappTemplateName: string;
  notificationMessageTemplate: string;
  envWhatsappConfigured: boolean;
  envSmsConfigured: boolean;
}

interface NotificationHistoryItem {
  id: string;
  orderId: string | null;
  orderNumber: string | null;
  customerName: string | null;
  channel: "sms" | "whatsapp" | "system";
  eventType: string;
  recipient: string;
  templateName: string | null;
  status: "queued" | "sent" | "delivered" | "failed" | "skipped";
  providerMessageId: string | null;
  errorMessage: string | null;
  retryCount: number;
  sentAt: string | null;
  createdAt: string;
}

export function NotificationSettingsCard() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingChannel, setTestingChannel] = useState<"sms" | "whatsapp" | null>(null);
  const [channelFilter, setChannelFilter] = useState<"all" | "sms" | "whatsapp">("all");
  const [testPhone, setTestPhone] = useState("");

  const [settings, setSettings] = useState<NotificationSettingsState | null>(null);
  const [history, setHistory] = useState<NotificationHistoryItem[]>([]);

  // Write-only secret inputs (never pre-filled from server)
  const [smsApiKey, setSmsApiKey] = useState("");
  const [smsApiSecret, setSmsApiSecret] = useState("");
  const [whatsappAccessToken, setWhatsappAccessToken] = useState("");

  const loadData = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch("/api/admin/notifications", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to load notification settings");
        return;
      }
      setSettings(data.settings);
      setHistory(data.history ?? []);
    } catch {
      toast.error("Network error loading notification settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/notifications", { cache: "no-store" })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) {
          toast.error(data.error || "Failed to load notification settings");
          return;
        }
        setSettings(data.settings);
        setHistory(data.history ?? []);
      })
      .catch(() => {
        if (active) toast.error("Network error loading notification settings");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          smsEnabled: settings.smsEnabled,
          whatsappEnabled: settings.whatsappEnabled,
          smsProvider: settings.smsProvider,
          smsSenderId: settings.smsSenderId,
          smsDltTemplateId: settings.smsDltTemplateId,
          smsWebhookUrl: settings.smsWebhookUrl,
          smsApiKey: smsApiKey.trim() || undefined,
          smsApiSecret: smsApiSecret.trim() || undefined,
          whatsappBusinessName: settings.whatsappBusinessName,
          whatsappPhoneNumberId: settings.whatsappPhoneNumberId,
          whatsappAccessToken: whatsappAccessToken.trim() || undefined,
          whatsappTemplateName: settings.whatsappTemplateName,
          notificationMessageTemplate: settings.notificationMessageTemplate,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save notification settings");
        return;
      }

      setSmsApiKey("");
      setSmsApiSecret("");
      setWhatsappAccessToken("");
      toast.success("Notification settings saved!");
      await loadData();
    } catch {
      toast.error("Network error saving notification settings");
    } finally {
      setSaving(false);
    }
  }

  async function handleTest(channel: "sms" | "whatsapp") {
    if (!testPhone.trim()) {
      toast.error("Enter a 10-digit Indian mobile number (+91) to send a test.");
      return;
    }
    setTestingChannel(channel);
    try {
      const res = await fetch("/api/admin/notifications/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, to: testPhone.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Test failed");
        return;
      }
      if (data.status === "sent") {
        toast.success(
          `Test ${channel.toUpperCase()} sent!${data.providerMessageId ? ` (ID: ${data.providerMessageId})` : ""}`,
        );
      } else {
        toast.warning(
          `Test ${channel.toUpperCase()} ${data.status}: ${data.errorMessage || "Check provider credentials"}`,
        );
      }
      await loadData();
    } catch {
      toast.error("Network error sending test notification");
    } finally {
      setTestingChannel(null);
    }
  }

  const filteredHistory =
    channelFilter === "all"
      ? history
      : history.filter((item) => item.channel === channelFilter);

  if (loading && !settings) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-10 text-sm text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading Notification Settings...
        </CardContent>
      </Card>
    );
  }

  if (!settings) return null;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Bell className="h-4 w-4 text-amber-500" />
                Notifications (SMS &amp; WhatsApp)
              </CardTitle>
              <CardDescription className="mt-1">
                Automatically send branded thank-you &amp; paid bill notifications to{" "}
                <span className="font-medium text-foreground">{settings.restaurantName}</span>{" "}
                customers after order completion and verified payment.
              </CardDescription>
            </div>
            <div className="flex items-center gap-1.5">
              <Badge
                variant={settings.smsEnabled ? "default" : "secondary"}
                className={settings.smsEnabled ? "bg-emerald-600 text-white" : ""}
              >
                SMS {settings.smsEnabled ? "On" : "Off"}
              </Badge>
              <Badge
                variant={settings.whatsappEnabled ? "default" : "secondary"}
                className={settings.whatsappEnabled ? "bg-emerald-600 text-white" : ""}
              >
                WhatsApp {settings.whatsappEnabled ? "On" : "Off"}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSave} className="space-y-6">
            {/* Enable/Disable Toggles */}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center justify-between rounded-xl border bg-muted/20 p-3.5 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="h-4 w-4 text-amber-500" />
                  <div>
                    <p className="text-sm font-semibold">Enable SMS Notifications</p>
                    <p className="text-xs text-muted-foreground">
                      Send bill confirmation SMS to +91 numbers
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.smsEnabled}
                  onChange={(e) =>
                    setSettings({ ...settings, smsEnabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-amber-500"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl border bg-muted/20 p-3.5 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="h-4 w-4 text-emerald-500" />
                  <div>
                    <p className="text-sm font-semibold">Enable WhatsApp Notifications</p>
                    <p className="text-xs text-muted-foreground">
                      Send approved WhatsApp Business template
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.whatsappEnabled}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsappEnabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-emerald-500"
                />
              </label>
            </div>

            {/* SMS Provider Config */}
            <div className="space-y-3 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold">SMS Provider Configuration</h4>
                {settings.hasSmsApiKey || settings.envSmsConfigured ? (
                  <Badge variant="outline" className="text-emerald-500 border-emerald-500/30">
                    Credentials Configured
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-amber-500 border-amber-500/30">
                    Needs API Key
                  </Badge>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="smsProvider">SMS Provider</Label>
                  <select
                    id="smsProvider"
                    value={settings.smsProvider}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        smsProvider: e.target.value as SmsProvider,
                      })
                    }
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs"
                  >
                    <option value="twilio">Twilio</option>
                    <option value="msg91">MSG91 (India DLT)</option>
                    <option value="fast2sms">Fast2SMS (India DLT)</option>
                    <option value="webhook">Custom SMS Webhook</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="smsSenderId">Approved Sender ID / From Number</Label>
                  <Input
                    id="smsSenderId"
                    placeholder="e.g. RESTIV or +14155552671"
                    value={settings.smsSenderId}
                    onChange={(e) =>
                      setSettings({ ...settings, smsSenderId: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="smsDltTemplateId">DLT Template ID (Optional)</Label>
                  <Input
                    id="smsDltTemplateId"
                    placeholder="India DLT Template ID"
                    value={settings.smsDltTemplateId}
                    onChange={(e) =>
                      setSettings({ ...settings, smsDltTemplateId: e.target.value })
                    }
                  />
                </div>

                {settings.smsProvider === "webhook" ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="smsWebhookUrl">SMS Webhook URL</Label>
                    <Input
                      id="smsWebhookUrl"
                      placeholder="https://your-sms-gateway.example/send"
                      value={settings.smsWebhookUrl}
                      onChange={(e) =>
                        setSettings({ ...settings, smsWebhookUrl: e.target.value })
                      }
                    />
                  </div>
                ) : null}

                <div className="space-y-1.5">
                  <Label htmlFor="smsApiKey">
                    API Key / Account SID{" "}
                    {settings.hasSmsApiKey ? "(Saved — enter to replace)" : ""}
                  </Label>
                  <Input
                    id="smsApiKey"
                    type="password"
                    autoComplete="new-password"
                    placeholder={settings.hasSmsApiKey ? "••••••••••••" : "Enter API Key / SID"}
                    value={smsApiKey}
                    onChange={(e) => setSmsApiKey(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="smsApiSecret">
                    API Secret / Auth Token{" "}
                    {settings.hasSmsApiSecret ? "(Saved — enter to replace)" : ""}
                  </Label>
                  <Input
                    id="smsApiSecret"
                    type="password"
                    autoComplete="new-password"
                    placeholder={
                      settings.hasSmsApiSecret ? "••••••••••••" : "Enter Auth Token (if required)"
                    }
                    value={smsApiSecret}
                    onChange={(e) => setSmsApiSecret(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* WhatsApp Business API Config */}
            <div className="space-y-3 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold">WhatsApp Business API Configuration</h4>
                {settings.hasWhatsappAccessToken || settings.envWhatsappConfigured ? (
                  <Badge variant="outline" className="text-emerald-500 border-emerald-500/30">
                    Token Configured
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-amber-500 border-amber-500/30">
                    Needs Access Token
                  </Badge>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="waBusinessName">WhatsApp Business Display Name</Label>
                  <Input
                    id="waBusinessName"
                    placeholder={settings.restaurantName}
                    value={settings.whatsappBusinessName}
                    onChange={(e) =>
                      setSettings({ ...settings, whatsappBusinessName: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="waTemplateName">Approved Meta Template Name</Label>
                  <Input
                    id="waTemplateName"
                    placeholder="smartdine_payment_thank_you"
                    value={settings.whatsappTemplateName}
                    onChange={(e) =>
                      setSettings({ ...settings, whatsappTemplateName: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="waPhoneNumberId">WhatsApp Phone Number ID</Label>
                  <Input
                    id="waPhoneNumberId"
                    placeholder="Meta Phone Number ID (or uses server env)"
                    value={settings.whatsappPhoneNumberId}
                    onChange={(e) =>
                      setSettings({ ...settings, whatsappPhoneNumberId: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="waAccessToken">
                    WhatsApp Access Token{" "}
                    {settings.hasWhatsappAccessToken ? "(Saved — enter to replace)" : ""}
                  </Label>
                  <Input
                    id="waAccessToken"
                    type="password"
                    autoComplete="new-password"
                    placeholder={
                      settings.hasWhatsappAccessToken
                        ? "••••••••••••"
                        : "Permanent Meta Token (or uses server env)"
                    }
                    value={whatsappAccessToken}
                    onChange={(e) => setWhatsappAccessToken(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Message Template Customization */}
            <div className="space-y-2 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="notifTemplate" className="text-sm font-semibold">
                  Message Template Customization
                </Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      notificationMessageTemplate: DEFAULT_NOTIFICATION_TEMPLATE,
                    })
                  }
                >
                  <RotateCcw className="mr-1 h-3 w-3" />
                  Reset Default
                </Button>
              </div>
              <Textarea
                id="notifTemplate"
                rows={10}
                value={settings.notificationMessageTemplate}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    notificationMessageTemplate: e.target.value,
                  })
                }
                className="font-mono text-xs"
              />
              <p className="text-[11px] text-muted-foreground">
                Dynamic placeholders:{" "}
                <code>[HOTEL NAME]</code>, <code>[ORDER ID]</code>, <code>[AMOUNT]</code>,{" "}
                <code>[DATE]</code>.
              </p>
            </div>

            {/* Save + Test Controls */}
            <div className="flex flex-col gap-3 rounded-xl border bg-muted/20 p-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="testNotifPhone">Test Mobile Number (+91)</Label>
                <div className="flex flex-wrap gap-2">
                  <Input
                    id="testNotifPhone"
                    type="tel"
                    placeholder="e.g. 9876543210"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    className="max-w-[220px]"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={testingChannel !== null}
                    onClick={() => void handleTest("sms")}
                  >
                    {testingChannel === "sms" ? (
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="mr-1.5 h-3.5 w-3.5 text-amber-500" />
                    )}
                    Test SMS
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={testingChannel !== null}
                    onClick={() => void handleTest("whatsapp")}
                  >
                    {testingChannel === "whatsapp" ? (
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <MessageSquare className="mr-1.5 h-3.5 w-3.5 text-emerald-500" />
                    )}
                    Test WhatsApp
                  </Button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={saving}
                className="bg-amber-600 text-white hover:bg-amber-700"
              >
                {saving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Notification Settings
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Notification History */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <History className="h-4 w-4 text-amber-500" />
                Notification History ({filteredHistory.length})
              </CardTitle>
              <CardDescription className="mt-0.5">
                Delivery status and error logs for SMS and WhatsApp customer notifications.
              </CardDescription>
            </div>

            <div className="flex items-center gap-1.5">
              {(["all", "sms", "whatsapp"] as const).map((tab) => (
                <Button
                  key={tab}
                  type="button"
                  size="xs"
                  variant={channelFilter === tab ? "default" : "outline"}
                  onClick={() => setChannelFilter(tab)}
                  className={
                    channelFilter === tab ? "bg-amber-600 text-white hover:bg-amber-700" : ""
                  }
                >
                  {tab === "all" ? "All" : tab === "sms" ? "SMS" : "WhatsApp"}
                </Button>
              ))}
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => void loadData(true)}
                disabled={loading}
              >
                <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {filteredHistory.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No notification logs recorded yet.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {filteredHistory.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col gap-1.5 rounded-xl border bg-card p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant="outline"
                        className={
                          log.channel === "sms"
                            ? "border-amber-500/40 text-amber-500"
                            : "border-emerald-500/40 text-emerald-500"
                        }
                      >
                        {log.channel.toUpperCase()}
                      </Badge>
                      <span className="font-semibold text-foreground">{log.recipient}</span>
                      {log.customerName ? (
                        <span className="text-muted-foreground">• {log.customerName}</span>
                      ) : null}
                      {log.orderNumber ? (
                        <Badge variant="secondary" className="text-[10px]">
                          Order {log.orderNumber}
                        </Badge>
                      ) : null}
                    </div>
                    {log.errorMessage ? (
                      <p className="text-rose-400 break-words">Error: {log.errorMessage}</p>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                    <Badge
                      variant={log.status === "failed" ? "destructive" : "secondary"}
                      className={
                        log.status === "sent" || log.status === "delivered"
                          ? "bg-emerald-500/15 text-emerald-500 border-emerald-500/30"
                          : ""
                      }
                    >
                      {log.status === "sent" || log.status === "delivered" ? (
                        <CheckCircle2 className="mr-1 h-3 w-3" />
                      ) : log.status === "failed" ? (
                        <XCircle className="mr-1 h-3 w-3" />
                      ) : null}
                      {log.status.toUpperCase()}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground">
                      {new Date(log.sentAt || log.createdAt).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
