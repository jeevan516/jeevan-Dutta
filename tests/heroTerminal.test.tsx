import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { HeroTerminalCard, TERMINAL_PICKS, terminalServices } from '../src/components/ui/HeroTerminalCard';
import { SERVICES } from '../src/data/missionControl';

afterEach(() => cleanup());

describe('HeroTerminalCard', () => {
  it('prints the three picked systems with their results straight from SERVICES', () => {
    const picks = terminalServices();
    expect(picks.map((s) => s.id)).toEqual(TERMINAL_PICKS);

    render(<HeroTerminalCard language="en" />);
    for (const s of picks) {
      expect(screen.getByText(s.name)).toBeInTheDocument();
      expect(screen.getByText(s.result)).toBeInTheDocument();
    }
    expect(screen.getAllByText('status --running').length).toBeGreaterThan(0);
    // The test setup reports reduced motion: every line is shown at once, nothing waits for the typewriter
    for (const line of document.querySelectorAll('.hero-term__line')) {
      expect(line.getAttribute('data-shown')).toBe('true');
    }
    const link = screen.getByRole('link', { name: new RegExp(`all ${SERVICES.length} systems`) });
    expect(link).toHaveAttribute('href', '#mission-control');
  });

  it('localizes the closing link to German', () => {
    render(<HeroTerminalCard language="de" />);
    expect(screen.getByRole('link', { name: new RegExp(`alle ${SERVICES.length} Systeme`) })).toBeInTheDocument();
  });
});
