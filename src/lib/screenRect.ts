/**
 * Where the desk's monitor screen ends up once the camera has moved in, in pixels of the pinned stage.
 * The 3D camera (DeskScene) and the HTML screen (Opening) both use this, so the story content sits
 * exactly on the monitor. On phones the screen fills the stage below the nav instead.
 */
export const NAV_H = 64;
export const SCREEN_ASPECT = 16 / 9; // matches the monitor's screen (1.6 × 0.9)
export const BASE_W = 1200; // the story screen is designed at this width, then scaled to fit

export type Rect = { x: number; y: number; w: number; h: number; framed: boolean };

export function screenRect(vw: number, vh: number): Rect {
  if (vw < 768) return { x: 0, y: NAV_H, w: vw, h: vh - NAV_H, framed: false };
  const avail = vh - NAV_H;
  const w = Math.min(vw * 0.68, avail * 0.7 * SCREEN_ASPECT);
  const h = w / SCREEN_ASPECT;
  // Slightly above centre, so the stand, keyboard and desk show underneath.
  return { x: (vw - w) / 2, y: NAV_H + (avail - h) / 2 - avail * 0.07, w, h, framed: true };
}
