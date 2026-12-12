/**
 * Apple WWDC "Designing Fluid Interfaces" physical motion math.
 * Pure functions decoupled from React/DOM for deterministic testing.
 */

/**
 * Exponential momentum projection used by iOS scroll views and fluid sheets.
 * Predicts where a gesture will naturally come to rest given its release velocity (px/s).
 * decelerationRate: 0.998 = normal iOS scroll, 0.99 = snappier sheet.
 */
export function projectMomentum(
  initialVelocityPxPerSec: number,
  decelerationRate: number = 0.998
): number {
  if (!Number.isFinite(initialVelocityPxPerSec)) return 0;
  const clampedRate = Math.min(0.9995, Math.max(0.5, decelerationRate));
  return ((initialVelocityPxPerSec / 1000) * clampedRate) / (1 - clampedRate);
}

/**
 * Progressive rubber-band damping past a soft boundary (Apple WWDC 2018).
 * Works symmetrically for negative (upward) or positive overshoot.
 */
export function rubberband(
  overshootPx: number,
  dimensionPx: number,
  constant: number = 0.55
): number {
  if (overshootPx === 0 || dimensionPx <= 0) return 0;
  const abs = Math.abs(overshootPx);
  const damped = (abs * dimensionPx * constant) / (dimensionPx + constant * abs);
  return overshootPx < 0 ? -damped : damped;
}

/**
 * Decides whether a bottom sheet should dismiss or snap back based on
 * Apple's projected resting endpoint rather than raw release position alone.
 */
export function resolveSheetDismissal(
  currentOffsetPx: number,
  velocityPxPerSec: number,
  sheetHeightPx: number
): boolean {
  if (currentOffsetPx <= 0 || sheetHeightPx <= 0) return false;
  // Strong upward flick cancels dismissal even if currently dragged partway down
  if (velocityPxPerSec < -350) return false;

  const projected = currentOffsetPx + projectMomentum(velocityPxPerSec, 0.992);
  const dismissLine = Math.min(180, sheetHeightPx * 0.34);

  return projected >= dismissLine || currentOffsetPx >= sheetHeightPx * 0.42;
}

/**
 * Computes instantaneous pointer velocity (px/s) from a short ring buffer of samples.
 */
export interface PointerSample {
  y: number;
  t: number;
}

export function computePointerVelocity(samples: PointerSample[]): number {
  if (samples.length < 2) return 0;
  const latest = samples[samples.length - 1];
  // Find earliest sample within the last 100ms window for smooth flick detection
  let anchor = samples[0];
  for (let i = samples.length - 2; i >= 0; i--) {
    anchor = samples[i];
    if (latest.t - anchor.t >= 60) break;
  }
  const dt = latest.t - anchor.t;
  if (dt <= 0) return 0;
  return ((latest.y - anchor.y) / dt) * 1000;
}
