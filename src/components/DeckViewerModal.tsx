import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Presentation, X } from 'lucide-react';
import decksData from '../data/decks.generated.json';
import { useModalA11y } from '../services/useModalA11y';
import { ui } from '../services/uiClasses';

interface DeckSlide {
  index: number;
  title: string;
  lines: string[];
}

interface DeckEntry {
  file: string;
  name: string;
  slideCount: number;
  sizeKB: number;
  slides: DeckSlide[];
}

const DECKS = decksData as Record<string, DeckEntry>;

// The decks carry setup slides (shell commands, local URLs and ports) that matter to someone running the
// project, not to a visitor. The preview hides those lines; the downloadable .pptx keeps them.
const INTERNAL_LINE = /(^\s*[$#] )|localhost|127\.0\.0\.1|0\.0\.0\.0|portainer|docker compose|\buv (run|sync)\b|\bnpm run\b/i;
const visibleLines = (lines: string[]) => lines.filter((line) => !INTERNAL_LINE.test(line));

interface DeckViewerModalProps {
  deckUrl: string | null;
  title?: string;
  onClose: () => void;
  language?: 'en' | 'de';
}

export const DeckViewerModal: React.FC<DeckViewerModalProps> = ({
  deckUrl,
  title,
  onClose,
  language = 'en',
}) => {
  const isDe = language === 'de';
  const cleanUrl = deckUrl ? deckUrl.replace(/^\.\//, '') : '';
  const deck = cleanUrl ? DECKS[cleanUrl] : undefined;
  const [slideIdx, setSlideIdx] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useModalA11y(Boolean(deck), onClose, dialogRef);

  useEffect(() => {
    setSlideIdx(0);
  }, [cleanUrl]);

  useEffect(() => {
    if (!deck) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSlideIdx((i) => Math.min(deck.slides.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSlideIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deck]);

  if (!deck || deck.slides.length === 0) return null;

  const slide = deck.slides[Math.min(slideIdx, deck.slides.length - 1)];
  const shownLines = visibleLines(slide.lines);
  const sizeLabel = deck.sizeKB >= 1024 ? `${(deck.sizeKB / 1024).toFixed(1)} MB` : `${deck.sizeKB} KB`;

  return (
    <div className={ui.overlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="deck-viewer-title"
        tabIndex={-1}
        className={`${ui.panel} max-w-3xl overflow-hidden flex flex-col max-h-[90vh]`}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-line flex items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2.5">
            <Presentation className="w-4 h-4 text-accent-fg shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h3 id="deck-viewer-title" className="font-display font-bold text-base text-fg truncate">
                {title || deck.name}
              </h3>
              <p className="text-xs font-mono text-subtle">
                {isDe ? 'Folie' : 'Slide'} {slide.index} / {deck.slideCount} · .pptx ({sizeLabel})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={deck.file}
              download
              className={`${ui.btnSecondary} !px-3 !py-1.5 text-xs`}
              aria-label={isDe ? 'PowerPoint-Datei herunterladen' : 'Download PowerPoint deck'}
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isDe ? 'PPTX laden' : 'Download PPTX'}</span>
            </a>
            <button type="button" onClick={onClose} className={ui.iconBtn} aria-label={isDe ? 'Schließen' : 'Close'}>
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Slide card canvas */}
        <div className="p-5 sm:p-8 overflow-y-auto flex-1 bg-bg/70 space-y-5">
          <div className="rounded-2xl border border-line-strong bg-surface p-6 sm:p-8 shadow-md min-h-[260px] flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-accent-fg">
                <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                {isDe ? `Folie ${slide.index}` : `Slide ${slide.index}`}
              </div>
              <h4 className="font-display font-bold text-xl sm:text-2xl text-fg leading-snug">{slide.title}</h4>
              {shownLines.length > 0 ? (
                <ul className="space-y-2.5 text-sm sm:text-base text-muted leading-relaxed">
                  {shownLines.map((line, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-teal shrink-0" aria-hidden="true" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              ) : slide.lines.length > 0 ? (
                <p className="text-sm text-subtle italic">
                  {isDe
                    ? 'Setup- und Startbefehle: in der PPTX-Datei zum Herunterladen.'
                    : 'Setup and run commands are in the downloadable PPTX.'}
                </p>
              ) : (
                <p className="text-sm text-subtle italic">
                  {isDe
                    ? 'Visuelle Folie — vollständige Abbildungen in der PPTX-Datei oder Screenshot-Galerie.'
                    : 'Visual slide — full diagrams are included in the screenshot gallery and downloadable PPTX.'}
                </p>
              )}
            </div>
          </div>

          {/* Slide quick index dots */}
          <div className="flex flex-wrap items-center gap-1.5" aria-label={isDe ? 'Folien-Auswahl' : 'Slide selector'}>
            {deck.slides.map((s, idx) => (
              <button
                key={s.index}
                type="button"
                onClick={() => setSlideIdx(idx)}
                className={`rounded-lg px-2.5 py-1 text-xs font-mono transition-colors ${
                  idx === slideIdx
                    ? 'bg-accent text-on-accent font-bold'
                    : 'bg-surface border border-line text-muted hover:text-fg hover:border-line-strong'
                }`}
                aria-current={idx === slideIdx ? 'page' : undefined}
                title={s.title}
              >
                {s.index}
              </button>
            ))}
          </div>
        </div>

        {/* Footer controls */}
        <div className="px-5 py-3 border-t border-line bg-surface flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={slideIdx <= 0}
            onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
            className={`${ui.btnSecondary} text-xs disabled:opacity-40`}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            {isDe ? 'Zurück' : 'Previous'}
          </button>
          <span className="text-xs font-mono text-subtle hidden sm:inline">← / →</span>
          <button
            type="button"
            disabled={slideIdx >= deck.slides.length - 1}
            onClick={() => setSlideIdx((i) => Math.min(deck.slides.length - 1, i + 1))}
            className={`${ui.btnPrimary} text-xs disabled:opacity-40`}
          >
            {isDe ? 'Weiter' : 'Next'}
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
