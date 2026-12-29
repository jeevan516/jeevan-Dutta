import { describe, expect, it } from 'vitest';
import { decideTier, FrameWatchdog, qualitySettings, type QualitySignals } from '../src/components/desk3d/quality';

const desktop: QualitySignals = { finePointer: true, coarsePointer: false, devicePixelRatio: 2, saveData: false, cores: 10 };

describe('desk 3D quality tier', () => {
  it('gives a desktop with a fine pointer and dpr <= 2 the high tier', () => {
    expect(decideTier(desktop)).toBe('high');
    expect(decideTier({ ...desktop, devicePixelRatio: 1, cores: undefined })).toBe('high');
  });

  it('drops phones, coarse pointers, save-data, few cores and very dense screens to low', () => {
    expect(decideTier({ ...desktop, finePointer: false, coarsePointer: true, devicePixelRatio: 3 })).toBe('low');
    expect(decideTier({ ...desktop, coarsePointer: true })).toBe('low');
    expect(decideTier({ ...desktop, saveData: true })).toBe('low');
    expect(decideTier({ ...desktop, cores: 2 })).toBe('low');
    expect(decideTier({ ...desktop, devicePixelRatio: 2.5 })).toBe('low');
  });

  it('honours the ?desk3d= override and ignores unknown values', () => {
    expect(decideTier({ ...desktop, override: 'low' })).toBe('low');
    expect(decideTier({ ...desktop, coarsePointer: true, override: 'high' })).toBe('high');
    expect(decideTier({ ...desktop, override: 'ultra' })).toBe('high');
  });

  it('turns the reflection off and shrinks the shadow map and particle count on low', () => {
    const high = qualitySettings('high', false);
    const low = qualitySettings('low', false);
    expect(high).toMatchObject({ reflections: true, shadowMapSize: 1024 });
    expect(low).toMatchObject({ reflections: false, shadowMapSize: 512 });
    expect(low.particles).toBeLessThan(high.particles);
    expect(high.particles).toBeLessThanOrEqual(2000);
  });

  it('disables the particles entirely under prefers-reduced-motion, on both tiers', () => {
    expect(qualitySettings('high', true).particles).toBe(0);
    expect(qualitySettings('low', true).particles).toBe(0);
  });
});

describe('frame-time watchdog', () => {
  const run = (dog: FrameWatchdog, ms: number, frames: number) => {
    let fired = false;
    for (let i = 0; i < frames; i++) fired = dog.push(ms) || fired;
    return fired;
  };

  it('fires once frames stay slow for about two seconds', () => {
    const dog = new FrameWatchdog();
    expect(run(dog, 16, 70)).toBe(false); // warm-up at 60 fps
    expect(run(dog, 50, 30)).toBe(false); // 1.5 s slow
    expect(run(dog, 50, 12)).toBe(true); // past 2 s
  });

  it('stays quiet at 60 fps, on brief hitches and on a single huge delta from a hidden tab', () => {
    const dog = new FrameWatchdog();
    expect(run(dog, 16, 600)).toBe(false);
    for (let i = 0; i < 20; i++) {
      expect(run(dog, 60, 5)).toBe(false);
      expect(run(dog, 16, 40)).toBe(false);
    }
    expect(dog.push(5000)).toBe(false);
  });
});
