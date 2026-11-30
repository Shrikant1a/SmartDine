import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { AuthorizationError, requireApiStaffPermission } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isWhatsAppConfigured, sendWhatsAppTemplate } from "@/lib/whatsapp/client";

const PHONE_OTP_COOKIE = "restivo-owner-phone-otp";
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes

const sendOtpSchema = z.object({
  action: z.literal("send"),
  channel: z.enum(["email", "phone"]),
});

const verifyPhoneOtpSchema = z.object({
  action: z.literal("verify_phone"),
  otp: z.string().regex(/^\d{6}$/, "OTP must be a 6-digit code"),
});

const updatePasswordSchema = z.object({
  action: z.literal("update"),
  channel: z.enum(["email", "phone"]),
  otp: z.string().regex(/^\d{6}$/, "OTP must be a 6-digit code"),
  newPassword: z
    .string()
    .min(10, "New password must be at least 10 characters")
    .max(128, "Password is too long"),
});

const requestSchema = z.discriminatedUnion("action", [
  sendOtpSchema,
  verifyPhoneOtpSchema,
  updatePasswordSchema,
]);

function getOtpSigningSecret(): string {
  return (
    process.env.QR_SIGNING_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "restivo-fallback-otp-secret"
  );
}

function signPhoneOtpPayload(userId: string, otp: string, exp: number): string {
  const payload = JSON.stringify({ userId, otpHash: hashOtp(userId, otp), exp });
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getOtpSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function hashOtp(userId: string, otp: string): string {
  return crypto
    .createHmac("sha256", getOtpSigningSecret())
    .update(`${userId}:${otp}`)
    .digest("hex");
}

function verifyPhoneOtpToken(
  token: string,
  userId: string,
  otp: string,
): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getOtpSigningSecret())
    .update(encoded)
    .digest("base64url");
  if (
    sig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))
  ) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as { userId?: string; otpHash?: string; exp?: number };
    if (
      parsed.userId !== userId ||
      typeof parsed.exp !== "number" ||
      Date.now() > parsed.exp
    ) {
      return false;
    }
    const candidateHash = hashOtp(userId, otp);
    return (
      typeof parsed.otpHash === "string" &&
      parsed.otpHash.length === candidateHash.length &&
      crypto.timingSafeEqual(
        Buffer.from(parsed.otpHash),
        Buffer.from(candidateHash),
      )
    );
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireApiStaffPermission("staff:manage");
    if (session.staff.role !== "owner") {
      return NextResponse.json(
        { error: "Only the restaurant owner can change the owner password." },
        { status: 403 },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request" },
        { status: 400 },
      );
    }

    const supabase = await createSupabaseServerClient();
    const admin = createSupabaseAdminClient();

    if (parsed.data.action === "send") {
      if (parsed.data.channel === "email") {
        const { error } = await supabase.auth.reauthenticate();
        if (error) {
          return NextResponse.json(
            {
              error:
                error.message ||
                "Could not send OTP to your registered email. Please try again shortly.",
            },
            { status: 400 },
          );
        }
        return NextResponse.json({
          ok: true,
          channel: "email",
          destination: session.email,
        });
      }

      // Phone / WhatsApp OTP channel
      if (!isWhatsAppConfigured()) {
        return NextResponse.json(
          {
            error:
              "Mobile OTP is not configured on this server. Please use your Registered Email to receive the OTP.",
          },
          { status: 400 },
        );
      }

      const { data: restaurant } = await admin
        .from("restaurants")
        .select("owner_whatsapp, phone")
        .eq("id", session.staff.restaurant_id)
        .maybeSingle();

      const targetPhone =
        session.staff.phone ||
        restaurant?.owner_whatsapp ||
        restaurant?.phone ||
        null;

      if (!targetPhone) {
        return NextResponse.json(
          {
            error:
              "No mobile number is registered for the owner. Please use Registered Email.",
          },
          { status: 400 },
        );
      }

      const otp = String(crypto.randomInt(100000, 999999));
      const result = await sendWhatsAppTemplate({
        to: targetPhone,
        templateName: "restivo_owner_otp",
        bodyParameters: [otp],
      });

      if (result.status !== "sent") {
        return NextResponse.json(
          {
            error:
              result.errorMessage ||
              "Failed to send OTP to registered mobile number. Please use Registered Email.",
          },
          { status: 400 },
        );
      }

      const cookieStore = await cookies();
      cookieStore.set(
        PHONE_OTP_COOKIE,
        signPhoneOtpPayload(session.userId, otp, Date.now() + OTP_TTL_MS),
        {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          maxAge: 300,
          path: "/",
        },
      );

      return NextResponse.json({
        ok: true,
        channel: "phone",
        destination: targetPhone,
      });
    }

    if (parsed.data.action === "verify_phone") {
      const cookieStore = await cookies();
      const token = cookieStore.get(PHONE_OTP_COOKIE)?.value;
      if (!token || !verifyPhoneOtpToken(token, session.userId, parsed.data.otp)) {
        return NextResponse.json(
          { error: "Invalid or expired OTP code." },
          { status: 400 },
        );
      }
      return NextResponse.json({ ok: true, verified: true });
    }

    // action === "update"
    if (parsed.data.channel === "email") {
      const { error } = await supabase.auth.updateUser({
        password: parsed.data.newPassword,
        nonce: parsed.data.otp,
      });

      if (error) {
        return NextResponse.json(
          {
            error:
              error.message ||
              "Invalid or expired OTP code. Please request a new OTP.",
          },
          { status: 400 },
        );
      }
    } else {
      const cookieStore = await cookies();
      const token = cookieStore.get(PHONE_OTP_COOKIE)?.value;
      if (!token || !verifyPhoneOtpToken(token, session.userId, parsed.data.otp)) {
        return NextResponse.json(
          { error: "Invalid or expired OTP code. Please request a new OTP." },
          { status: 400 },
        );
      }

      const { error } = await admin.auth.admin.updateUserById(session.userId, {
        password: parsed.data.newPassword,
      });

      if (error) {
        return NextResponse.json(
          { error: error.message || "Failed to update password." },
          { status: 500 },
        );
      }

      cookieStore.delete(PHONE_OTP_COOKIE);
    }

    await admin.from("audit_logs").insert({
      restaurant_id: session.staff.restaurant_id,
      staff_id: session.staff.id,
      actor_role: session.staff.role,
      action: "owner.password_change",
      entity_type: "staff",
      entity_id: session.staff.id,
      old_values: null,
      new_values: { channel: parsed.data.channel },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: "Failed to process password change request" },
      { status: 500 },
    );
  }
}
