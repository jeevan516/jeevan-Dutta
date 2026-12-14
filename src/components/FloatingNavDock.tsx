import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Download, Mail } from 'lucide-react';
import { playTactileClick } from '../services/soundFx';
import { scrollToTop } from '../services/clientUtils';

interface FloatingNavDockProps {
  onOpenResume?: () => void;
  onOpenContact?: () => void;
  /** Kept for API compatibility: the header owns the command palette button. */
  onOpenPalette?: () => void;
  language?: 'en' | 'de';
}

const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg/60';

/**
 * The only floating control: back to top, plus the two recruiter actions (get in touch, CV).
 * Section navigation lives in the header, so there is one nav to learn, not two.
 * Sits bottom-left on every screen; bottom-right stays free for the chatbot launcher.
 */
export const FloatingNavDock: React.FC<FloatingNavDockProps> = ({ onOpenResume, onOpenContact, language = 'en' }) => {
  const isDe = language === 'de';
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const update = () => setIsVisible(window.scrollY > 400);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.nav
          aria-label={isDe ? 'Schnellzugriff' : 'Quick actions'}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed bottom-4 left-4 z-40 flex items-center gap-1 p-1 rounded-full bg-bg/95 backdrop-blur-xl border border-line-strong shadow-xl"
        >
          {onOpenContact && (
            <button
              type="button"
              onClick={() => {
                playTactileClick();
                onOpenContact();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent hover:bg-accent-hover text-on-accent text-xs font-bold ${FOCUS_RING}`}
              aria-label={isDe ? 'Kontakt aufnehmen' : 'Get in touch'}
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isDe ? 'Kontakt' : 'Hire'}</span>
            </button>
          )}
          {onOpenResume && (
            <button
              type="button"
              onClick={() => {
                playTactileClick();
                onOpenResume();
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold text-fg hover:bg-surface-2 ${FOCUS_RING}`}
              aria-label={isDe ? 'Lebenslauf als PDF herunterladen' : 'Download CV as PDF'}
            >
              <Download className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
              <span>CV</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playTactileClick();
              scrollToTop();
            }}
            className={`p-2 rounded-full text-muted hover:text-fg hover:bg-surface-2 transition-colors ${FOCUS_RING}`}
            aria-label={isDe ? 'Nach oben scrollen' : 'Back to top'}
            title={isDe ? 'Nach oben' : 'Back to top'}
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </button>
        </motion.nav>
      )}
    </AnimatePresence>
  );
};
