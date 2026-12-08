import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DeckViewerModal } from '../src/components/DeckViewerModal';
import { RecruiterCommandPalette } from '../src/components/RecruiterCommandPalette';
import { RecruiterFastTrackSection } from '../src/components/RecruiterFastTrackSection';

afterEach(() => cleanup());

describe('recruiter & viewer interactive components', () => {
  it('pages through extracted PPTX slides inside DeckViewerModal', () => {
    render(<DeckViewerModal deckUrl="decks/rail-delay-copilot.pptx" title="Rail Deck" onClose={vi.fn()} />);
    expect(screen.getByText('Rail Deck')).toBeInTheDocument();
    expect(screen.getByText(/Slide 1 \//)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Next/i }));
    expect(screen.getByText(/Slide 2 \//)).toBeInTheDocument();
  });

  it('filters commands in RecruiterCommandPalette and triggers prefilled intro invite', () => {
    const onOpenContact = vi.fn();
    render(
      <RecruiterCommandPalette
        isOpen={true}
        onClose={vi.fn()}
        onOpenContact={onOpenContact}
        onOpenResume={vi.fn()}
        onOpenBrief={vi.fn()}
        onOpenChatbot={vi.fn()}
        onJumpToSection={vi.fn()}
      />,
    );

    const search = screen.getByRole('textbox', { name: /Search commands/i });
    fireEvent.change(search, { target: { value: '15-min' } });
    const btn = screen.getByRole('button', { name: /15-min Intro Call/i });
    fireEvent.click(btn);
    expect(onOpenContact).toHaveBeenCalledWith(expect.objectContaining({ template: 'fulltime' }));
  });

  it('switches engineering tracks and localizes RecruiterFastTrackSection to German', () => {
    const onOpenContact = vi.fn();
    render(
      <RecruiterFastTrackSection
        onOpenContact={onOpenContact}
        onOpenResume={vi.fn()}
        onOpenBrief={vi.fn()}
        onOpenChatbot={vi.fn()}
        onOpenPalette={vi.fn()}
        language="de"
      />,
    );

    expect(screen.getByText(/Rollen-Match & Direktkontakt/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /MLOps & Datenplattformen/i }));
    expect(screen.getByText(/Electricity & Fuel Forecasting/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Für diese Rolle einladen/i }));
    expect(onOpenContact).toHaveBeenCalledWith(
      expect.objectContaining({ template: 'fulltime', message: expect.stringContaining('MLOps') }),
    );
  });
});
