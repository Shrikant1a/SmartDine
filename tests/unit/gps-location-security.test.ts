import { describe, expect, it } from "vitest";
import {
  calculateHaversineDistanceMeters,
  evaluateLocationVerification,
} from "@/lib/security/geo";
import {
  generateRawQrToken,
  hashQrToken,
  signTableSession,
  verifyTableSession,
} from "@/lib/security/qr";

const SESSION_SECRET = "test-session-secret-at-least-32-chars";
const QR_SECRET = "test-qr-secret-at-least-32-chars-long";

// Example coordinates: Pune restaurant location
const REST_LAT = 18.52043;
const REST_LNG = 73.856744;

describe("GPS Location & QR Security", () => {
  it("computes Haversine distance accurately (0m for identical coords)", () => {
    expect(
      calculateHaversineDistanceMeters(REST_LAT, REST_LNG, REST_LAT, REST_LNG),
    ).toBe(0);
  });

  it("allows customer inside 50m radius with acceptable GPS accuracy", () => {
    // ~15m north of restaurant
    const result = evaluateLocationVerification({
      gpsEnabled: true,
      restaurantLat: REST_LAT,
      restaurantLng: REST_LNG,
      allowedRadiusMeters: 50,
      maxAccuracyMeters: 30,
      customerLat: REST_LAT + 0.000135,
      customerLng: REST_LNG,
      accuracyMeters: 12,
    });

    expect(result.allowed).toBe(true);
    expect(result.status).toBe("verified");
    expect(result.distanceMeters).toBeLessThan(20);
  });

  it("blocks customer outside the configured restaurant radius", () => {
    // ~111m north of restaurant
    const result = evaluateLocationVerification({
      gpsEnabled: true,
      restaurantLat: REST_LAT,
      restaurantLng: REST_LNG,
      allowedRadiusMeters: 50,
      maxAccuracyMeters: 30,
      customerLat: REST_LAT + 0.001,
      customerLng: REST_LNG,
      accuracyMeters: 10,
    });

    expect(result.allowed).toBe(false);
    expect(result.status).toBe("outside_premises");
    expect(result.distanceMeters).toBeGreaterThan(100);
  });

  it("rejects poor GPS accuracy exceeding maxAccuracyMeters", () => {
    const result = evaluateLocationVerification({
      gpsEnabled: true,
      restaurantLat: REST_LAT,
      restaurantLng: REST_LNG,
      allowedRadiusMeters: 50,
      maxAccuracyMeters: 30,
      customerLat: REST_LAT,
      customerLng: REST_LNG,
      accuracyMeters: 65,
    });

    expect(result.allowed).toBe(false);
    expect(result.status).toBe("poor_accuracy");
  });

  it("rejects invalid or missing customer coordinates when GPS is enabled", () => {
    const result = evaluateLocationVerification({
      gpsEnabled: true,
      restaurantLat: REST_LAT,
      restaurantLng: REST_LNG,
      allowedRadiusMeters: 50,
      maxAccuracyMeters: 30,
      customerLat: null,
      customerLng: undefined,
      accuracyMeters: 10,
    });

    expect(result.allowed).toBe(false);
    expect(result.status).toBe("invalid_coordinates");
  });

  it("rejects when GPS is enabled but restaurant coordinates are unconfigured", () => {
    const result = evaluateLocationVerification({
      gpsEnabled: true,
      restaurantLat: null,
      restaurantLng: null,
      allowedRadiusMeters: 50,
      maxAccuracyMeters: 30,
      customerLat: REST_LAT,
      customerLng: REST_LNG,
      accuracyMeters: 10,
    });

    expect(result.allowed).toBe(false);
    expect(result.status).toBe("not_configured");
  });

  it("permits access when GPS verification is disabled", () => {
    const result = evaluateLocationVerification({
      gpsEnabled: false,
      restaurantLat: null,
      restaurantLng: null,
      allowedRadiusMeters: 50,
      maxAccuracyMeters: 30,
      customerLat: null,
      customerLng: null,
      accuracyMeters: null,
    });

    expect(result.allowed).toBe(true);
    expect(result.status).toBe("gps_disabled");
  });

  it("binds table session cookies to sessionId, tableId, and tokenVersion", () => {
    const signed = signTableSession(
      {
        tableId: "44444444-4444-4444-8444-444444444401",
        restaurantId: "11111111-1111-4111-8111-111111111111",
        tableNumber: "T1",
        tokenVersion: 2,
        sessionId: "99999999-9999-4999-8999-999999999999",
        gpsVerified: true,
      },
      SESSION_SECRET,
      1800,
    );

    const decoded = verifyTableSession(signed, SESSION_SECRET);
    expect(decoded).not.toBeNull();
    expect(decoded?.sessionId).toBe("99999999-9999-4999-8999-999999999999");
    expect(decoded?.gpsVerified).toBe(true);
    expect(decoded?.tokenVersion).toBe(2);

    // Tampered token rejected
    expect(verifyTableSession(`${signed}x`, SESSION_SECRET)).toBeNull();

    // Regenerated QR token produces a different hash
    const raw1 = generateRawQrToken();
    const raw2 = generateRawQrToken();
    expect(hashQrToken(raw1, QR_SECRET)).not.toBe(hashQrToken(raw2, QR_SECRET));
  });
});
