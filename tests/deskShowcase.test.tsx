import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DeskShowcase } from '../src/components/desk3d/DeskShowcase';

afterEach(() => cleanup());

describe('DeskShowcase (3D hero scene)', () => {
  it('falls back to the static image with a text description when WebGL is unavailable', () => {
    // jsdom has no WebGL, so the lazy three.js chunk must never be requested
    render(<DeskShowcase language="en" />);
    const scene = screen.getByRole('img', { name: /interactive 3d illustration/i });
    expect(scene).toBeInTheDocument();
    expect(scene.querySelector('img')?.getAttribute('src')).toBe('./desk-3d-fallback.jpg');
    expect(scene.querySelector('canvas')).toBeNull();
    // the pause control only exists while the 3D scene runs
    expect(screen.queryByRole('button', { name: /pause rotation/i })) .toBeNull();
  });

  it('offers a skip link past the scene and lists the projects shown on the monitor', () => {
    render(<DeskShowcase language="en" />);
    const skip = screen.getByRole('link', { name: /skip 3d scene/i });
    expect(skip).toHaveAttribute('href', '#desk-3d-end');
    expect(document.getElementById('desk-3d-end')).not.toBeNull();
    expect(screen.getByRole('list', { name: /projects shown on the monitor/i }).querySelectorAll('li')).toHaveLength(5);
  });

  it('is available in German', () => {
    render(<DeskShowcase language="de" />);
    expect(screen.getByRole('img', { name: /interaktive 3d-illustration/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /3d-szene überspringen/i })).toBeInTheDocument();
  });
});
