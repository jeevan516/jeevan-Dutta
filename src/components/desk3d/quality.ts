/**
 * Graphics quality for the 3D desk. Kept free of three.js so the main bundle can import it:
 * the tier is decided before the lazy 3D chunk loads.
 */
export type QualityTier = 'high' | 'low';

export interface QualitySignals {
  /** `(pointer: fine)`: a mouse or trackpad. */
  finePointer: boolean;
  /** `(pointer: coarse)`: a touch screen is the main input. */
  coarsePointer: boolean;
  devicePixelRatio: number;
  /** The visitor asked for less data (`navigator.connection.saveData`). */
  saveData: boolean;
  /** `navigator.hardwareConcurrency`, when the browser tells us. */
  cores?: number;
  /** `?desk3d=high|low` in the URL: forces a tier (for testing). */
  override?: string | null;
}

/** Fewer logical cores than this counts as a low-end device. */
export const MIN_CORES = 4;

/**
 * high: desktop with a fine pointer and devicePixelRatio <= 2, everything on.
 * low: phones, coarse pointers, save-data, few cores or very dense screens: no reflection, smaller
 * shadow map, fewer particles.
 */
export function decideTier(s: QualitySignals): QualityTier {
  if (s.override === 'high' || s.override === 'low') return s.override;
  if (s.saveData) return 'low';
  if (s.coarsePointer || !s.finePointer) return 'low';
  if (s.devicePixelRatio > 2) return 'low';
  if (s.cores !== undefined && s.cores > 0 && s.cores < MIN_CORES) return 'low';
  return 'high';
}

export function readQualitySignals(win: Window = window): QualitySignals {
  const nav = win.navigator as Navigator & { connection?: { saveData?: boolean } };
  let override: string | null = null;
  try {
    override = new URLSearchParams(win.location.search).get('desk3d');
  } catch {
    override = null;
  }
  return {
    finePointer: win.matchMedia('(pointer: fine)').matches,
    coarsePointer: win.matchMedia('(pointer: coarse)').matches,
    devicePixelRatio: win.devicePixelRatio || 1,
    saveData: Boolean(nav.connection?.saveData),
    cores: nav.hardwareConcurrency || undefined,
    override,
  };
}

export interface QualitySettings {
  /** Glossy planar reflection on the floor (renders the scene a second time). */
  reflections: boolean;
  shadowMapSize: number;
  /** Shader-driven dust motes; 0 turns the particle system off. */
  particles: number;
  /** Upper bound for the canvas pixel ratio. */
  maxDpr: number;
  /** Cube-map size of the procedural studio environment (rendered once). */
  envResolution: number;
}

export function qualitySettings(tier: QualityTier, reducedMotion: boolean): QualitySettings {
  const high = tier === 'high';
  return {
    reflections: high,
    shadowMapSize: high ? 1024 : 512,
    // Under prefers-reduced-motion there is nothing to drift, so the particles are not drawn at all.
    particles: reducedMotion ? 0 : high ? 600 : 220,
    maxDpr: high ? 2 : 1.5,
    envResolution: high ? 128 : 64,
  };
}

/**
 * Drops the scene to the low tier when frames stay slow. Feed it each frame's delta (ms); it returns
 * true once the frames have averaged slower than `budgetMs` for `windowMs` in a row.
 */
export class FrameWatchdog {
  private slowFor = 0;
  private seen = 0;
  constructor(
    private readonly budgetMs = 28, // about 35 fps
    private readonly windowMs = 2000,
    private readonly warmupMs = 1000, // shader compiles and the first uploads are slow anyway
  ) {}

  push(deltaMs: number): boolean {
    // A hidden tab or a paused frameloop gives one huge delta: that is not a slow device.
    if (!Number.isFinite(deltaMs) || deltaMs <= 0 || deltaMs > 1000) return false;
    deltaMs = Math.min(deltaMs, 250); // one long hitch counts, but cannot trip the watchdog by itself
    this.seen += deltaMs;
    if (this.seen < this.warmupMs) return false;
    if (deltaMs > this.budgetMs) {
      this.slowFor += deltaMs;
    } else {
      // one fast frame does not clear a slow streak, but a run of them does
      this.slowFor = Math.max(0, this.slowFor - deltaMs * 2);
    }
    return this.slowFor >= this.windowMs;
  }

  reset() {
    this.slowFor = 0;
    this.seen = 0;
  }
}
