import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DeckViewerModal } from '../src/components/DeckViewerModal';
import { JeevanChatbot } from '../src/components/JeevanChatbot';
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

  it('opens JeevanChatbot, retrieves Hybrid RAG citations, and jumps to target sections', () => {
    vi.useFakeTimers();
    try {
      const onJump = vi.fn();
      render(
        <JeevanChatbot
          onOpenContact={vi.fn()}
          onOpenBrief={vi.fn()}
          onJumpToSection={onJump}
          language="en"
        />,
      );

      fireEvent.click(screen.getByRole('button', { name: /Open Jeevan's Hybrid RAG career assistant/i }));
      const input = screen.getByLabelText(/Ask a question or paste job requirements/i);
      fireEvent.change(input, { target: { value: 'ZanderLink CRC-5 FPGA deterministic timing' } });
      fireEvent.submit(input.closest('form')!);

      act(() => {
        vi.advanceTimersByTime(260);
      });

      const sourcesBtn = screen.getByRole('button', { name: /grounded RAG sources/i });
      expect(sourcesBtn).toBeInTheDocument();
      fireEvent.click(sourcesBtn);

      const jumpBtns = screen.getAllByRole('button', { name: /Jump/i });
      expect(jumpBtns.length).toBeGreaterThan(0);
      fireEvent.click(jumpBtns[0]);
      expect(onJump).toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
});
