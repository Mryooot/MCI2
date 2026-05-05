/**
 * Einfache 2D-Kollisionen (AABB und Kreis).
 */

import type { AxisAlignedRectangle } from "./types";

export function rectsOverlap(a: AxisAlignedRectangle, b: AxisAlignedRectangle): boolean {
  if (a.right <= b.left || b.right <= a.left) {
    return false;
  }
  if (a.bottom <= b.top || b.bottom <= a.top) {
    return false;
  }
  return true;
}

export function rectFromCenterHalfExtents(
  cx: number,
  cy: number,
  halfW: number,
  halfH: number,
): AxisAlignedRectangle {
  return {
    left: cx - halfW,
    top: cy - halfH,
    right: cx + halfW,
    bottom: cy + halfH,
  };
}

export function circleOverlapsRect(
  cx: number,
  cy: number,
  radius: number,
  r: AxisAlignedRectangle,
): boolean {
  const closestX: number = cx < r.left ? r.left : cx > r.right ? r.right : cx;
  const closestY: number = cy < r.top ? r.top : cy > r.bottom ? r.bottom : cy;
  const dx: number = cx - closestX;
  const dy: number = cy - closestY;
  return dx * dx + dy * dy <= radius * radius;
}
