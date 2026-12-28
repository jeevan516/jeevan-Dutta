import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// framer-motion caches the reduced-motion preference for the whole run, so each test sets it here
const motion = vi.hoisted(() => ({ reduce: true }));
vi.mock('framer-motion', async (orig) => ({
  ...(await orig<typeof import('framer-motion')>()),
  useReducedMotion: () => motion.reduce,
}));
vi.mock('../src/services/clientUtils', async (orig) => ({
  ...(await orig<typeof import('../src/services/clientUtils')>()),
  copyText: vi.fn(async () => true),
}));

import { BloodSection } from '../src/components/blood/BloodSection';
import { DeviceMockup } from '../src/components/ui/DeviceMockup';

const realGetContext = HTMLCanvasElement.prototype.getContext;
function fakeWebGL(on: boolean) {
  HTMLCanvasElement.prototype.getContext = (on
    ? (id: string) => (id.startsWith('webgl') ? ({} as RenderingContext) : null)
    : () => null) as typeof realGetContext;
}

beforeEach(() => {
  motion.reduce = true;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  HTMLCanvasElement.prototype.getContext = realGetContext;
});

describe('BloodSection splash controls', () => {
  it('offers Splash (button and keyboard stage) when WebGL runs and motion is allowed', () => {
    fakeWebGL(true);
    motion.reduce = false;
    render(<BloodSection language="en" />);
    expect(screen.getByRole('button', { name: /^splash$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /interactive 3d red liquid/i })).toHaveAttribute('tabindex', '0');
  });

  it('has no splash control under reduced motion (a splash would freeze the drop mid-splash)', () => {
    fakeWebGL(true);
    motion.reduce = true;
    render(<BloodSection language="en" />);
    expect(screen.queryByRole('button', { name: /^splash$/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /interactive 3d red liquid/i })).toBeNull();
    expect(screen.queryByText(/click or tap it to splash/i)).toBeNull();
  });

  it('has no splash control without WebGL (nothing would react)', () => {
    fakeWebGL(false);
    motion.reduce = false;
    render(<BloodSection language="en" />);
    expect(screen.queryByRole('button', { name: /^splash$/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /interactive 3d red liquid/i })).toBeNull();
    expect(document.querySelector('.blood-stage')).not.toHaveAttribute('tabindex');
  });
});

describe('BloodSection copy buttons and numbers', () => {
  it('announces a copy and a second click restarts the "copied" timer', async () => {
    vi.useFakeTimers();
    render(<BloodSection language="en" />);
    const btn = screen.getByRole('button', { name: /copy: blood test$/i });
    await act(async () => fireEvent.click(btn));
    expect(screen.getAllByRole('status').some((s) => /copied/i.test(s.textContent ?? ''))).toBe(true);
    await act(async () => vi.advanceTimersByTime(1000));
    await act(async () => fireEvent.click(btn));
    await act(async () => vi.advanceTimersByTime(700)); // 1,700 ms after the first click, 700 after the second
    expect(btn).toHaveTextContent(/copied/i);
    await act(async () => vi.advanceTimersByTime(1000));
    expect(btn).toHaveTextContent(/^copy$/i);
  });

  it('says what a fresh package needs before the WebAssembly build works', () => {
    render(<BloodSection language="en" />);
    const row = screen.getByText(/--target wasm32-unknown-unknown/).closest('li')!;
    expect(within(row).getByText(/@export/)).toBeInTheDocument();
  });

  it('reads each stat label once to screen readers', () => {
    render(<BloodSection language="en" />);
    const labels = screen.getAllByText('projects use Blood');
    expect(labels.filter((el) => !el.closest('[aria-hidden="true"]'))).toHaveLength(1);
  });
});

describe('DeviceMockup auto-cycling', () => {
  it('does not announce screens it changes by itself, only ones the visitor picks', async () => {
    vi.useFakeTimers();
    motion.reduce = false;
    render(<DeviceMockup language="en" />);
    const note = document.querySelector('.dm-note')!;
    expect(note.getAttribute('aria-live') ?? 'off').toBe('off');
    await act(async () => fireEvent.click(screen.getByRole('button', { name: /flood early warning/i })));
    expect(note).toHaveAttribute('aria-live', 'polite');
  });

  it('stops cycling while keyboard focus is on the tabs', async () => {
    vi.useFakeTimers();
    motion.reduce = false;
    render(<DeviceMockup language="en" />);
    const first = screen.getByRole('button', { name: /rail delay copilot/i });
    await act(async () => first.focus());
    await act(async () => vi.advanceTimersByTime(6500));
    expect(first).toHaveAttribute('aria-pressed', 'true');
  });
});
