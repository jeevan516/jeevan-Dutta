import React from 'react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Navbar } from '../src/components/Navbar';
import { FloatingNavDock } from '../src/components/FloatingNavDock';
import { LazySection, REVEAL_ALL_EVENT } from '../src/components/ui/LazySection';

afterEach(() => cleanup());

const noop = () => {};
const renderNavbar = (props: Partial<React.ComponentProps<typeof Navbar>> = {}) =>
  render(
    <Navbar
      activeView="showcase"
      setActiveView={noop}
      onOpenContact={noop}
      onOpenBrief={noop}
      onOpenResume={noop}
      theme="light"
      onToggleTheme={noop}
      {...props}
    />,
  );

describe('header navigation', () => {
  it('keeps availability visible and offers the six key sections plus CV in one row', () => {
    renderNavbar();
    expect(screen.getByText(/available for work/i)).toBeInTheDocument();
    const main = screen.getByRole('navigation', { name: /main sections/i });
    const labels = within(main).getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(labels).toEqual(['#projects', '#experience', '#skills', '#blood', '#about', '#contact']);
    expect(within(main).getByRole('button', { name: /cv/i })).toBeInTheDocument();
  });

  it('opens an all-sections menu and closes it with Escape', () => {
    renderNavbar();
    const toggle = screen.getByRole('button', { name: /all sections/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const panel = document.getElementById('mobile-nav-panel')!;
    expect(within(panel).getByRole('link', { name: /neuefische|bootcamp/i })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps the CV and contact actions in the floating control only after scrolling, with back to top', () => {
    const open = vi.fn();
    Object.defineProperty(window, 'scrollY', { value: 800, configurable: true });
    render(<FloatingNavDock onOpenResume={open} onOpenContact={noop} />);
    expect(screen.getByRole('button', { name: /back to top/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /download cv/i }));
    expect(open).toHaveBeenCalledTimes(1);
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  });
});

describe('LazySection', () => {
  it('renders a placeholder with the section id, then mounts children on a reveal-all event', () => {
    render(
      <LazySection id="projects" minHeight={300}>
        <p>section body</p>
      </LazySection>,
    );
    expect(document.getElementById('projects')).not.toBeNull();
    expect(screen.queryByText('section body')).toBeNull();
    act(() => {
      window.dispatchEvent(new Event(REVEAL_ALL_EVENT));
    });
    expect(screen.getByText('section body')).toBeInTheDocument();
  });
});
