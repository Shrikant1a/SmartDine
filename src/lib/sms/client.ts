import "server-only";
import { normalizeIndianMobile } from "@/lib/validation/common";

export type SmsProvider = "twilio" | "msg91" | "fast2sms" | "webhook";

export interface SmsSendRequest {
  to: string;
  message: string;
  provider?: SmsProvider;
  senderId?: string | null;
  dltTemplateId?: string | null;
  webhookUrl?: string | null;
  apiKey?: string | null;
  apiSecret?: string | null;
}

export interface SmsSendResult {
  status: "sent" | "failed" | "skipped";
  providerMessageId?: string;
  errorMessage?: string;
  retryCount: number;
}

function resolveSmsCredentials(req: SmsSendRequest) {
  const provider: SmsProvider = req.provider ?? "twilio";
  const apiKey = req.apiKey?.trim() || process.env.SMS_API_KEY || process.env.TWILIO_ACCOUNT_SID || "";
  const apiSecret =
    req.apiSecret?.trim() || process.env.SMS_API_SECRET || process.env.TWILIO_AUTH_TOKEN || "";
  const senderId = req.senderId?.trim() || process.env.SMS_SENDER_ID || process.env.TWILIO_FROM_NUMBER || "";
  const dltTemplateId = req.dltTemplateId?.trim() || process.env.SMS_DLT_TEMPLATE_ID || "";
  const webhookUrl = req.webhookUrl?.trim() || process.env.SMS_WEBHOOK_URL || "";

  return { provider, apiKey, apiSecret, senderId, dltTemplateId, webhookUrl };
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function sendOnce(
  normalizedTo: string,
  message: string,
  cfg: ReturnType<typeof resolveSmsCredentials>,
): Promise<{ ok: boolean; retriable: boolean; id?: string; error?: string }> {
  const tenDigit = normalizedTo.replace(/^\+91/, "");

  try {
    if (cfg.provider === "twilio") {
      if (!cfg.apiKey || !cfg.apiSecret || !cfg.senderId) {
        return {
          ok: false,
          retriable: false,
          error: "Twilio credentials (Account SID, Auth Token, Sender ID/From Number) are not configured.",
        };
      }
      const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(cfg.apiKey)}/Messages.json`;
      const form = new URLSearchParams({
        To: normalizedTo,
        From: cfg.senderId,
        Body: message,
      });
      const auth = Buffer.from(`${cfg.apiKey}:${cfg.apiSecret}`).toString("base64");
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      });
      const data = (await res.json().catch(() => ({}))) as { sid?: string; message?: string };
      if (res.ok && data.sid) {
        return { ok: true, retriable: false, id: data.sid };
      }
      return {
        ok: false,
        retriable: res.status >= 500 || res.status === 429,
        error: data.message ?? `Twilio HTTP ${res.status}`,
      };
    }

    if (cfg.provider === "msg91") {
      if (!cfg.apiKey || !cfg.senderId) {
        return {
          ok: false,
          retriable: false,
          error: "MSG91 API Key and Sender ID are required.",
        };
      }
      const res = await fetch("https://control.msg91.com/api/v5/flow/", {
        method: "POST",
        headers: {
          authkey: cfg.apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          template_id: cfg.dltTemplateId || undefined,
          sender: cfg.senderId,
          short_url: "0",
          mobiles: `91${tenDigit}`,
          message,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        type?: string;
        message?: string;
        request_id?: string;
      };
      if (res.ok && data.type !== "error") {
        return { ok: true, retriable: false, id: data.request_id ?? data.message };
      }
      return {
        ok: false,
        retriable: res.status >= 500 || res.status === 429,
        error: data.message ?? `MSG91 HTTP ${res.status}`,
      };
    }

    if (cfg.provider === "fast2sms") {
      if (!cfg.apiKey) {
        return {
          ok: false,
          retriable: false,
          error: "Fast2SMS API Key is required.",
        };
      }
      const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
        method: "POST",
        headers: {
          authorization: cfg.apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          route: cfg.dltTemplateId ? "dlt" : "q",
          sender_id: cfg.senderId || undefined,
          message: cfg.dltTemplateId ? cfg.dltTemplateId : message,
          language: "english",
          numbers: tenDigit,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        return?: boolean;
        request_id?: string;
        message?: string | string[];
      };
      if (res.ok && data.return) {
        return { ok: true, retriable: false, id: data.request_id };
      }
      const msg = Array.isArray(data.message) ? data.message.join(", ") : data.message;
      return {
        ok: false,
        retriable: res.status >= 500 || res.status === 429,
        error: msg ?? `Fast2SMS HTTP ${res.status}`,
      };
    }

    // Custom webhook provider
    if (!cfg.webhookUrl) {
      return {
        ok: false,
        retriable: false,
        error: "SMS Webhook URL is not configured.",
      };
    }
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (cfg.apiKey) {
      headers.Authorization = `Bearer ${cfg.apiKey}`;
    }
    const res = await fetch(cfg.webhookUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({
        to: normalizedTo,
        senderId: cfg.senderId || undefined,
        dltTemplateId: cfg.dltTemplateId || undefined,
        message,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string; messageId?: string; error?: string };
    if (res.ok) {
      return { ok: true, retriable: false, id: data.messageId ?? data.id };
    }
    return {
      ok: false,
      retriable: res.status >= 500 || res.status === 429,
      error: data.error ?? `Webhook HTTP ${res.status}`,
    };
  } catch (err) {
    return {
      ok: false,
      retriable: true,
      error: err instanceof Error ? err.message : "Network error sending SMS",
    };
  }
}

export async function sendSmsNotification(req: SmsSendRequest): Promise<SmsSendResult> {
  const cfg = resolveSmsCredentials(req);
  const missingCreds =
    (cfg.provider === "twilio" && (!cfg.apiKey || !cfg.apiSecret || !cfg.senderId)) ||
    (cfg.provider === "msg91" && (!cfg.apiKey || !cfg.senderId)) ||
    (cfg.provider === "fast2sms" && !cfg.apiKey) ||
    (cfg.provider === "webhook" && !cfg.webhookUrl);

  if (missingCreds) {
    return {
      status: "skipped",
      errorMessage: `SMS provider (${cfg.provider}) credentials are not configured.`,
      retryCount: 0,
    };
  }

  const normalizedTo = normalizeIndianMobile(req.to);
  if (!normalizedTo) {
    return {
      status: "failed",
      errorMessage: "Invalid Indian mobile number (+91).",
      retryCount: 0,
    };
  }

  let lastError = "Unknown SMS error";
  let retries = 0;

  for (let attempt = 0; attempt < 3; attempt++) {
    const result = await sendOnce(normalizedTo, req.message, cfg);
    if (result.ok) {
      return {
        status: "sent",
        providerMessageId: result.id,
        retryCount: retries,
      };
    }
    lastError = result.error ?? lastError;
    if (!result.retriable || attempt === 2) break;
    retries += 1;
    await sleep(300 * (attempt + 1));
  }

  return {
    status: "failed",
    errorMessage: lastError,
    retryCount: retries,
  };
}
