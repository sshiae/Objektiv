import * as Location from "expo-location";

export type NormalizedLocation = {
  latitude: number;
  longitude: number;
  accuracyMeters: number; // 68% CEP
  altitudeMeters?: number;
  headingDegrees?: number;
  speedMetersPerSecond?: number;
  timestamp: number;
  source: "gps" | "network" | "fused" | "unknown";
  isJammingSuspected?: boolean;
  samples?: number;
};

const DESIRED_ACCURACY = Location.Accuracy.Highest;
const SAMPLE_WINDOW_MS = 3500;
const SAMPLE_INTERVAL_MS = 400;
const MAX_SAMPLES = Math.ceil(SAMPLE_WINDOW_MS / SAMPLE_INTERVAL_MS);

export default class LocationService {
  static async requestPermissions(): Promise<boolean> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === "granted";
  }

  static async getPreciseLocation(): Promise<NormalizedLocation | null> {
    try {
      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled) return null;

      const samples: Location.LocationObject[] = [];
      const deadline = Date.now() + SAMPLE_WINDOW_MS;

      // Initial quick read to warm up
      try {
        const quick = await Location.getCurrentPositionAsync({
          accuracy: DESIRED_ACCURACY,
          mayShowUserSettingsDialog: false,
        });
        samples.push(quick);
      } catch {}

      while (Date.now() < deadline && samples.length < MAX_SAMPLES) {
        try {
          const pos = await Location.getCurrentPositionAsync({
            accuracy: DESIRED_ACCURACY,
            mayShowUserSettingsDialog: false,
          });
          samples.push(pos);
        } catch {}
        await new Promise((r) => setTimeout(r, SAMPLE_INTERVAL_MS));
      }

      if (samples.length === 0) return null;

      // Heuristics: filter insane accuracies and jam detection
      const filtered = samples.filter(
        (s) =>
          typeof s.coords.accuracy === "number" &&
          s.coords.accuracy > 0 &&
          s.coords.accuracy < 2000
      );

      const accuracyStd = std(filtered.map((s) => s.coords.accuracy || 9999));
      const isJammingSuspected =
        accuracyStd > 200 ||
        filtered.every((s) => (s.coords.accuracy || 9999) > 150);

      // Weighted average by 1/accuracy
      const weighted = weightedAverage(filtered);
      if (!weighted)
        return normalize(samples[samples.length - 1], {
          isJammingSuspected: true,
          samples: samples.length,
        });

      return { ...weighted, isJammingSuspected, samples: samples.length };
    } catch {
      return null;
    }
  }
}

function normalize(
  s: Location.LocationObject,
  extra?: Partial<NormalizedLocation>
): NormalizedLocation {
  return {
    latitude: s.coords.latitude,
    longitude: s.coords.longitude,
    accuracyMeters: s.coords.accuracy ?? 9999,
    altitudeMeters: s.coords.altitude ?? undefined,
    headingDegrees: s.coords.heading ?? undefined,
    speedMetersPerSecond: s.coords.speed ?? undefined,
    timestamp: s.timestamp,
    source: sourceFrom(s),
    ...extra,
  };
}

function sourceFrom(s: Location.LocationObject): NormalizedLocation["source"] {
  // Expo Location does not expose provider; infer by accuracy
  const acc = s.coords.accuracy ?? 9999;
  if (acc <= 30) return "gps";
  if (acc <= 150) return "fused";
  return "network";
}

function weightedAverage(
  s: Location.LocationObject[]
): NormalizedLocation | null {
  if (s.length === 0) return null;
  let sumW = 0;
  let sumLat = 0;
  let sumLon = 0;
  let best: Location.LocationObject | null = null;
  for (const p of s) {
    const acc = p.coords.accuracy ?? 9999;
    const w = acc > 0 ? 1 / acc : 0;
    if (w === 0) continue;
    sumW += w;
    sumLat += p.coords.latitude * w;
    sumLon += p.coords.longitude * w;
    if (!best || acc < (best.coords.accuracy ?? 9999)) best = p;
  }
  if (sumW === 0 || !best) return null;
  return normalize(best, {
    latitude: sumLat / sumW,
    longitude: sumLon / sumW,
    accuracyMeters: Math.min(best.coords.accuracy ?? 9999, 9999),
  } as any);
}

function std(values: number[]): number {
  if (values.length <= 1) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance =
    values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) /
    (values.length - 1);
  return Math.sqrt(variance);
}
