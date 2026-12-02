const EARTH_RADIUS_METERS = 6_371_000;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function isValidCoordinates(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Calculates great-circle distance in metres between two WGS-84 coordinates
 * using the Haversine formula.
 */
export function calculateHaversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_METERS * c * 100) / 100;
}

export type LocationEvaluationStatus =
  | "verified"
  | "gps_disabled"
  | "not_configured"
  | "poor_accuracy"
  | "outside_premises"
  | "invalid_coordinates";

export interface LocationEvaluationResult {
  allowed: boolean;
  status: LocationEvaluationStatus;
  distanceMeters: number | null;
  accuracyMeters: number | null;
  allowedRadiusMeters: number;
  maxAccuracyMeters: number;
  message: string;
}

export function evaluateLocationVerification(params: {
  gpsEnabled: boolean;
  restaurantLat: number | null;
  restaurantLng: number | null;
  allowedRadiusMeters: number;
  maxAccuracyMeters: number;
  customerLat: number | null | undefined;
  customerLng: number | null | undefined;
  accuracyMeters: number | null | undefined;
}): LocationEvaluationResult {
  const {
    gpsEnabled,
    restaurantLat,
    restaurantLng,
    allowedRadiusMeters,
    maxAccuracyMeters,
    customerLat,
    customerLng,
    accuracyMeters,
  } = params;

  if (!gpsEnabled) {
    return {
      allowed: true,
      status: "gps_disabled",
      distanceMeters: null,
      accuracyMeters: null,
      allowedRadiusMeters,
      maxAccuracyMeters,
      message: "GPS verification is disabled for this restaurant.",
    };
  }

  if (
    restaurantLat === null ||
    restaurantLng === null ||
    !isValidCoordinates(restaurantLat, restaurantLng)
  ) {
    return {
      allowed: false,
      status: "not_configured",
      distanceMeters: null,
      accuracyMeters: null,
      allowedRadiusMeters,
      maxAccuracyMeters,
      message:
        "Restaurant location coordinates are not configured yet. Please contact staff.",
    };
  }

  if (
    typeof customerLat !== "number" ||
    typeof customerLng !== "number" ||
    !isValidCoordinates(customerLat, customerLng)
  ) {
    return {
      allowed: false,
      status: "invalid_coordinates",
      distanceMeters: null,
      accuracyMeters: typeof accuracyMeters === "number" ? accuracyMeters : null,
      allowedRadiusMeters,
      maxAccuracyMeters,
      message: "Unable to verify your location. Invalid GPS coordinates received.",
    };
  }

  if (
    typeof accuracyMeters !== "number" ||
    !Number.isFinite(accuracyMeters) ||
    accuracyMeters <= 0 ||
    accuracyMeters > maxAccuracyMeters
  ) {
    return {
      allowed: false,
      status: "poor_accuracy",
      distanceMeters: null,
      accuracyMeters: typeof accuracyMeters === "number" ? accuracyMeters : null,
      allowedRadiusMeters,
      maxAccuracyMeters,
      message: `GPS accuracy is insufficient (${typeof accuracyMeters === "number" ? Math.round(accuracyMeters) : "unknown"}m > ${maxAccuracyMeters}m allowed). Please enable precise location and retry.`,
    };
  }

  const distanceMeters = calculateHaversineDistanceMeters(
    restaurantLat,
    restaurantLng,
    customerLat,
    customerLng,
  );

  if (distanceMeters > allowedRadiusMeters) {
    return {
      allowed: false,
      status: "outside_premises",
      distanceMeters,
      accuracyMeters,
      allowedRadiusMeters,
      maxAccuracyMeters,
      message: `You are outside the restaurant premises (${Math.round(distanceMeters)}m away, allowed radius ${allowedRadiusMeters}m).`,
    };
  }

  return {
    allowed: true,
    status: "verified",
    distanceMeters,
    accuracyMeters,
    allowedRadiusMeters,
    maxAccuracyMeters,
    message: "Location verified successfully.",
  };
}
