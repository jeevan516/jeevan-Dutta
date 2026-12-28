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
    const list = screen.getByRole('list', { name: /blood commands/i });
    const row = within(list).getByText(/hello\.main --target wasm32-unknown-unknown/).closest('li')!;
    expect(within(row).getByText(/@export/)).toBeInTheDocument();
  });

  it('reads each stat label once to screen readers', () => {
    render(<BloodSection language="en" />);
    const labels = screen.getAllByText('projects use Blood');
    expect(labels.filter((el) => !el.closest('[aria-hidden="true"]'))).toHaveLength(1);
  });
});

describe('Blood terminal', () => {
  it('shows the whole real session at once under reduced motion, with no play buttons', () => {
    motion.reduce = true;
    render(<BloodSection language="en" />);
    const body = document.querySelector('.bt-body')!;
    expect(body).toHaveTextContent('hello from hello');
    expect(body).toHaveTextContent("error: no @export functions found in 'hello.main'");
    expect(body).toHaveTextContent('ok: built railweb -> railweb.wasm');
    expect(screen.queryByRole('button', { name: /play in the terminal/i })).toBeNull();
  });

  it('plays a picked command: types it, then prints its output', async () => {
    vi.useFakeTimers();
    motion.reduce = false;
    render(<BloodSection language="en" />);
    const pick = screen.getByRole('button', { name: /play in the terminal: blood run$/i });
    await act(async () => fireEvent.click(pick));
    expect(pick).toHaveAttribute('aria-pressed', 'true');
    const body = document.querySelector('.bt-body')!;
    expect(body.textContent).not.toContain('$ blood runhello from hello');
    for (let i = 0; i < 20; i++) await act(async () => vi.advanceTimersByTime(40));
    expect(body.textContent).toContain('/work/hello $ blood runhello from hello');
  });
});
