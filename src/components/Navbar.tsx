import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useReducedMotion } from 'framer-motion';
import {
  BarChart3,
  Mail,
  FileText,
  Github,
  Linkedin,
  Sparkles,
  Sun,
  Moon,
  Languages,
  Code2,
  Download,
  Volume2,
  VolumeX,
  Menu,
  X,
  Search,
  Ellipsis,
} from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { TRANSLATIONS } from '../data/translations';
import { isSoundFxEnabled, setSoundFxEnabled, playTactileClick } from '../services/soundFx';
import { scrollToSectionId, scrollToTop } from '../services/clientUtils';

type View = 'showcase' | 'classic' | 'tracker';

interface NavbarProps {
  activeView: View;
  setActiveView: (view: View) => void;
  onOpenContact: () => void;
  onOpenBrief: () => void;
  onOpenResume?: () => void;
  onOpenGitHubSync?: () => void;
  onOpenPalette?: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: (origin?: { x: number; y: number }) => void;
  language?: 'en' | 'de';
  onToggleLanguage?: () => void;
}

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bg';

// The five sections a recruiter looks for, always one tap away in the header row (the CV and contact
// buttons sit next to them). Every other section lives in the "All sections" menu.
const PRIMARY_SECTIONS = ['about', 'projects', 'blood', 'experience', 'skills', 'contact'];

// Which key link to highlight while the visitor is inside a secondary section.
const SECTION_GROUP: Record<string, string> = {
  education: 'about',
  'master-thesis': 'about',
  'academic-reference': 'about',
  'cs-playground': 'projects',
  'recruiter-fast-track': 'projects',
  'neuefische-journey': 'projects',
  'learning-map': 'projects',
  'mission-control': 'projects',
  'research-visuals': 'projects',
  'career-trajectory': 'experience',
  observability: 'skills',
  'tech-news': 'contact',
};

const ICON_BTN = `items-center justify-center w-10 h-10 rounded-lg text-muted hover:text-fg hover:bg-surface-2 transition-colors ${FOCUS_RING}`;

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  onOpenContact,
  onOpenBrief,
  onOpenResume,
  onOpenGitHubSync,
  onOpenPalette,
  theme,
  onToggleTheme,
  language = 'en',
  onToggleLanguage,
}) => {
  const [imageError, setImageError] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isSoundFxEnabled());
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);
  const keyNavRef = useRef<HTMLElement>(null);
  // The hero already shows the name; the header only shows it once the hero has scrolled away.
  const [pastHero, setPastHero] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > 360);
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const showName = pastHero || activeView !== 'showcase';
  const t = TRANSLATIONS[language].nav;
  const isDe = language === 'de';

  // The GitHub sync flow needs the local Express server (/api/*), which does not exist on GitHub Pages.
  // (Cast because the project has no vite/client type reference; Vite still statically replaces import.meta.env.DEV.)
  const isDev = (import.meta as unknown as { env: { DEV: boolean } }).env.DEV === true;
  const showGitHubSync = isDev && !!onOpenGitHubSync;

  const sectionLinks: { id: string; label: string }[] = [
    { id: 'blood', label: 'Blood' },
    { id: 'cs-playground', label: isDe ? 'Playground' : 'Playground' },
    { id: 'recruiter-fast-track', label: isDe ? 'Für Recruiter' : 'For Recruiters' },
    { id: 'neuefische-journey', label: isDe ? 'Bootcamp-Reise' : 'Bootcamp journey' },
    { id: 'about', label: t.about },
    { id: 'education', label: t.education },
    { id: 'master-thesis', label: t.masterThesis },
    { id: 'projects', label: t.projects },
    { id: 'skills', label: t.skills },
    { id: 'experience', label: t.experience },
    { id: 'research-visuals', label: isDe ? 'Forschung interaktiv' : 'Research visuals' },
    { id: 'career-trajectory', label: isDe ? 'Werdegang' : 'Trajectory' },
    { id: 'academic-reference', label: t.academicRef },
    { id: 'observability', label: 'Observability' },
    { id: 'tech-news', label: isDe ? 'Tech-News' : 'Tech News' },
    { id: 'contact', label: t.contact },
  ];

  const SHORT: Record<string, string> = {
    about: isDe ? 'Über mich' : 'About',
    projects: isDe ? 'Projekte' : 'Projects',
    blood: 'Blood',
    experience: isDe ? 'Erfahrung' : 'Experience',
    skills: isDe ? 'Skills' : 'Skills',
    contact: isDe ? 'Kontakt' : 'Contact',
  };
  const primaryLinks = PRIMARY_SECTIONS.map((id) => ({ ...sectionLinks.find((l) => l.id === id)!, short: SHORT[id] })).filter((l) => l.label);
  const moreLinks = sectionLinks.filter((l) => !PRIMARY_SECTIONS.includes(l.id));

  // Scroll-spy: the section currently under the header, for the active link and aria-current.
  const [activeId, setActiveId] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (activeView !== 'showcase') {
      setActiveId(null);
      return;
    }
    const ids = sectionLinks.map((l) => l.id);
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = (headerRef.current?.offsetHeight ?? 80) + 120;
      let current: string | null = null;
      let best = -Infinity;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= line && top > best) {
          best = top;
          current = id;
        }
      }
      setActiveId(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView, language]);
  const activePrimary = activeId ? (PRIMARY_SECTIONS.includes(activeId) ? activeId : SECTION_GROUP[activeId] ?? null) : null;

  // On narrow screens the key-link row scrolls sideways: keep the current section's link in view.
  useEffect(() => {
    const el = keyNavRef.current?.querySelector<HTMLElement>('[aria-current="location"]');
    const nav = keyNavRef.current;
    if (!el || !nav) return;
    nav.scrollTo?.({ left: Math.max(0, el.offsetLeft - nav.clientWidth / 2 + el.offsetWidth / 2), behavior: 'auto' });
  }, [activePrimary]);

  // Opening the menu moves focus to its first link so keyboard users land inside it.
  useEffect(() => {
    if (menuOpen) window.setTimeout(() => firstMenuLinkRef.current?.focus({ preventScroll: true }), 60);
  }, [menuOpen]);

  // Menu: Escape closes it and returns focus to its button; a click outside the header closes it too.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [menuOpen]);

  // More menu (secondary actions): Escape closes it and returns focus; a click outside closes it.
  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        moreButtonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [moreOpen]);

  /** Navigate to a section, switching to the showcase view first if the target only lives there. */
  const navigateTo = (id: string) => {
    playTactileClick();
    setMenuOpen(false);
    if (id !== 'contact' && activeView !== 'showcase') {
      setActiveView('showcase');
      // Wait for the showcase view to render before scrolling
      let attempts = 0;
      const tryScroll = () => {
        if (scrollToSectionId(id, 8) || attempts++ > 20) return;
        window.setTimeout(tryScroll, 50);
      };
      window.requestAnimationFrame(() => window.setTimeout(tryScroll, 30));
      return;
    }
    scrollToSectionId(id, 8);
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    navigateTo(id);
  };

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    playTactileClick();
    setMenuOpen(false);
    if (activeView !== 'showcase') setActiveView('showcase');
    scrollToTop();
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundFxEnabled(next);
    if (next) playTactileClick();
  };

  const handleSelectView = (view: View) => {
    playTactileClick();
    setMenuOpen(false);
    setActiveView(view);
    scrollToTop();
  };

  const runAndClose = (fn?: () => void) => () => {
    setMenuOpen(false);
    setMoreOpen(false);
    fn?.();
  };

  const handleThemeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onToggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  const views: { id: View; label: string; short: string; icon: typeof Sparkles }[] = [
    { id: 'showcase', label: t.showcaseView, short: isDe ? 'Übersicht' : 'Showcase', icon: Sparkles },
    { id: 'classic', label: isDe ? 'Klassisches Portfolio' : 'Classic Portfolio', short: isDe ? 'Klassisch' : 'Classic', icon: Code2 },
    { id: 'tracker', label: t.trackerView, short: 'Pipeline', icon: BarChart3 },
  ];

  return (
    <header
      ref={headerRef}
      data-scrolled={scrolled}
      className="pro-header sticky top-0 z-50 w-full"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo & identity */}
          <a
            href="#hero"
            onClick={handleLogoClick}
            aria-label={isDe ? 'Zum Seitenanfang' : 'Back to top'}
            className={`flex items-center gap-3 group shrink-0 rounded-xl ${FOCUS_RING}`}
          >
            <div className="relative w-10 h-10 rounded-xl overflow-hidden ring-2 ring-accent/70 shrink-0 bg-surface-2 shadow-[var(--pro-glow)] transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105">
              {!imageError ? (
                <img
                  src="./jeevan-dutta.jpg"
                  alt=""
                  width={40}
                  height={40}
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-full h-full bg-ink-2 flex items-center justify-center text-white font-extrabold text-sm">
                  JD
                </div>
              )}
            </div>
            <div className="min-w-0">
              <span
                className={`block font-display font-bold text-base tracking-tight text-fg group-hover:text-accent-fg transition-[opacity,transform,color] duration-300 whitespace-nowrap ${
                  showName ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1 h-0 overflow-hidden'
                }`}
                aria-hidden={!showName}
              >
                {PERSONAL_INFO.name}
              </span>
              <span className="flex items-center gap-1.5 text-[13px] text-muted whitespace-nowrap">
                <span className="relative flex w-2 h-2" aria-hidden="true">
                  <span className="absolute inset-0 rounded-full bg-success opacity-60 motion-safe:animate-ping" />
                  <span className="relative w-2 h-2 rounded-full bg-success" />
                </span>
                {isDe ? 'Sofort verfügbar' : 'Available for work'}
              </span>
            </div>
          </a>

          {/* Right actions: search, one grouped icon cluster, then the three recruiter actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {onOpenPalette && (
              <button
                id="navbar-command-palette-btn"
                onClick={() => {
                  playTactileClick();
                  onOpenPalette();
                }}
                className={`pro-search hidden md:inline-flex ${FOCUS_RING}`}
                title={isDe ? 'Recruiter-Konsole öffnen (Strg+K)' : 'Open Quick Console (Ctrl+K)'}
                aria-label={isDe ? 'Recruiter-Konsole öffnen (Strg+K)' : 'Open Quick Console (Ctrl+K)'}
              >
                <Search className="w-4 h-4 text-accent-fg" aria-hidden="true" />
                <span className="hidden xl:inline pr-6">{isDe ? 'Suchen' : 'Search'}</span>
                <kbd aria-hidden="true">⌘K</kbd>
              </button>
            )}

            <div ref={moreRef} className="relative">
              <div className="pro-cluster" role="group" aria-label={isDe ? 'Einstellungen und Links' : 'Settings and links'}>
                {onToggleLanguage && (
                  <>
                    <button
                      id="navbar-language-toggle-btn"
                      onClick={onToggleLanguage}
                      className={`pro-cluster__btn hidden sm:inline-flex ${FOCUS_RING}`}
                      aria-label={isDe ? 'Switch to English' : 'Auf Deutsch umschalten'}
                      title={isDe ? 'Switch to English' : 'Auf Deutsch umschalten'}
                    >
                      <Languages className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
                      {isDe ? 'DE' : 'EN'}
                    </button>
                    <span className="pro-cluster__sep hidden sm:block" aria-hidden="true" />
                  </>
                )}
                <button
                  id="theme-toggle-btn"
                  onClick={handleThemeClick}
                  className={`pro-cluster__btn ${FOCUS_RING}`}
                  title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                  aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                  <span className="pro-theme-icon" aria-hidden="true">
                    <Sun className="pro-theme-icon__sun" />
                    <Moon className="pro-theme-icon__moon" />
                  </span>
                </button>
                <span className="pro-cluster__sep" aria-hidden="true" />
                <button
                  ref={moreButtonRef}
                  id="navbar-more-btn"
                  type="button"
                  onClick={() => setMoreOpen((o) => !o)}
                  aria-expanded={moreOpen}
                  aria-controls="navbar-more-panel"
                  aria-label={isDe ? 'Mehr: Profile, Sprache, Ton, Recruiter-Brief' : 'More: profiles, language, sound, recruiter brief'}
                  title={isDe ? 'Mehr' : 'More'}
                  className={`pro-cluster__btn ${FOCUS_RING}`}
                >
                  <Ellipsis className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {moreOpen && (
                <div id="navbar-more-panel" className="pro-popover">
                  <p className="pro-popover__label">{isDe ? 'Profile' : 'Profiles'}</p>
                  <a href={PERSONAL_INFO.github} target="_blank" rel="noopener noreferrer" onClick={() => setMoreOpen(false)} className={`pro-popover__item ${FOCUS_RING}`} aria-label="GitHub profile">
                    <Github aria-hidden="true" />
                    GitHub
                  </a>
                  <a href={PERSONAL_INFO.linkedin} target="_blank" rel="noopener noreferrer" onClick={() => setMoreOpen(false)} className={`pro-popover__item ${FOCUS_RING}`} aria-label="LinkedIn profile">
                    <Linkedin aria-hidden="true" />
                    LinkedIn
                  </a>
                  <hr />
                  <p className="pro-popover__label">{isDe ? 'Für Recruiter' : 'For recruiters'}</p>
                  <button type="button" onClick={runAndClose(onOpenBrief)} className={`pro-popover__item ${FOCUS_RING}`}>
                    <FileText aria-hidden="true" />
                    {t.recruiterBrief}
                  </button>
                  {onOpenResume && (
                    <button type="button" onClick={runAndClose(onOpenResume)} className={`pro-popover__item ${FOCUS_RING}`}>
                      <Download aria-hidden="true" />
                      {isDe ? 'Lebenslauf (PDF)' : 'Resume (PDF)'}
                    </button>
                  )}
                  {onOpenPalette && (
                    <button type="button" onClick={runAndClose(onOpenPalette)} className={`pro-popover__item ${FOCUS_RING}`}>
                      <Search aria-hidden="true" />
                      {isDe ? 'Schnellkonsole' : 'Quick console'}
                      <span className="pro-popover__meta">⌘K</span>
                    </button>
                  )}
                  <hr />
                  <p className="pro-popover__label">{isDe ? 'Einstellungen' : 'Preferences'}</p>
                  {onToggleLanguage && (
                    <button type="button" onClick={onToggleLanguage} className={`pro-popover__item ${FOCUS_RING}`}>
                      <Languages aria-hidden="true" />
                      {isDe ? 'Switch to English' : 'Auf Deutsch'}
                      <span className="pro-popover__meta">{isDe ? 'DE' : 'EN'}</span>
                    </button>
                  )}
                  <button
                    id="sound-fx-toggle-btn"
                    type="button"
                    onClick={handleToggleSound}
                    aria-pressed={soundOn}
                    aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
                    className={`pro-popover__item ${FOCUS_RING}`}
                  >
                    {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
                    {isDe ? 'Klickgeräusche' : 'Sound effects'}
                    <span className="pro-popover__meta">{soundOn ? (isDe ? 'an' : 'on') : isDe ? 'aus' : 'off'}</span>
                  </button>
                  {showGitHubSync && (
                    <button
                      id="navbar-github-sync-btn"
                      type="button"
                      onClick={runAndClose(onOpenGitHubSync)}
                      title="Dev only: sync & push to GitHub"
                      className={`pro-popover__item ${FOCUS_RING}`}
                    >
                      <Github aria-hidden="true" />
                      Sync (dev)
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              id="navbar-brief-btn"
              onClick={onOpenBrief}
              title={t.recruiterBrief}
              aria-label={t.recruiterBrief}
              className={`pro-btn-soft hidden lg:inline-flex h-11 px-4 text-sm ${FOCUS_RING}`}
            >
              <FileText className="w-4 h-4 text-teal" aria-hidden="true" />
              <span className="hidden xl:inline">{t.recruiterBrief}</span>
            </button>

            {onOpenResume && (
              <button
                id="navbar-resume-btn"
                onClick={onOpenResume}
                className={`pro-btn-soft hidden md:inline-flex h-11 px-4 text-sm ${FOCUS_RING}`}
                title={isDe ? 'Lebenslauf als PDF herunterladen' : 'Download CV as PDF'}
                aria-label={isDe ? 'Lebenslauf als PDF herunterladen' : 'Download CV as PDF'}
              >
                <Download className="w-4 h-4 text-accent-fg" aria-hidden="true" />
                <span className="hidden lg:inline">{isDe ? 'CV' : 'Resume'}</span>
              </button>
            )}

            <button
              id="navbar-contact-btn"
              onClick={onOpenContact}
              aria-label={t.getInTouch}
              className={`pro-btn h-11 px-3 sm:px-4 text-sm ${FOCUS_RING}`}
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t.getInTouch}</span>
            </button>
          </div>
        </div>

        {/* Row 2: key sections (left, sliding pill on the current one) and the view switcher (right) */}
        <div className="flex items-center gap-2 -mx-2 pb-2.5 text-sm font-medium text-muted">
          <nav
            ref={keyNavRef}
            aria-label={isDe ? 'Hauptabschnitte' : 'Main sections'}
            className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto [scrollbar-width:none]"
          >
            {primaryLinks.map((link) => {
              const active = activePrimary === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  data-nav-id={link.id}
                  onClick={(e) => handleLinkClick(e, link.id)}
                  aria-current={active ? 'location' : undefined}
                  className={`relative shrink-0 px-3 sm:px-3.5 py-1.5 rounded-full transition-colors ${FOCUS_RING} ${
                    active ? 'text-fg font-semibold' : 'hover:text-fg hover:bg-surface-2/70'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="navActiveSection"
                      aria-hidden="true"
                      className="pro-navlink__pill"
                      transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{link.short}</span>
                </a>
              );
            })}
            {onOpenResume && (
              <button
                type="button"
                onClick={onOpenResume}
                className={`md:hidden relative shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-accent-fg hover:text-fg hover:bg-surface-2/70 transition-colors ${FOCUS_RING}`}
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                {isDe ? 'Lebenslauf' : 'CV'}
              </button>
            )}
          </nav>
          <span className="hidden sm:block w-px h-4 mx-1.5 bg-line shrink-0" aria-hidden="true" />
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={isDe ? 'Alle Abschnitte' : 'All sections'}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:text-fg hover:bg-surface-2/70 transition-colors ${FOCUS_RING} ${menuOpen ? 'text-fg bg-surface-2' : ''}`}
          >
            {menuOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Menu className="w-4 h-4" aria-hidden="true" />}
            <span className="hidden sm:inline">{isDe ? 'Alle Abschnitte' : 'All sections'}</span>
          </button>

          {/* View switcher (tablet and desktop; phones find it in the All sections panel) */}
          <div
            role="tablist"
            aria-label={isDe ? 'Ansicht wählen' : 'Select view'}
            className="pro-seg hidden md:inline-flex shrink-0"
          >
            {views.map((v) => {
              const Icon = v.icon;
              const isActive = activeView === v.id;
              return (
                <button
                  key={v.id}
                  id={`view-${v.id}-tab`}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectView(v.id)}
                  title={v.label}
                  aria-label={v.label}
                  className={`relative z-10 isolate flex items-center gap-1.5 h-8 !min-h-8 px-3 rounded-full text-[13px] font-semibold transition-colors ${FOCUS_RING} ${
                    isActive ? 'text-on-accent' : 'text-muted hover:text-fg'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavbarModePill"
                      aria-hidden="true"
                      className="pro-seg__ink"
                      transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">{v.short}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reading progress: an aurora hairline along the bottom of the header */}
      <motion.div
        aria-hidden="true"
        className="nav-progress absolute left-0 right-0 -bottom-px h-[2px] origin-left bg-aurora-x"
        style={{ scaleX: scrollYProgress }}
      />

      {/* Mobile / tablet menu panel */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav-panel"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-line bg-bg"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4 max-h-[calc(100vh-4rem)] overflow-y-auto">
              {/* View switcher */}
              <div className="grid grid-cols-3 gap-1 p-1 bg-surface border border-line rounded-xl">
                {views.map((v) => {
                  const Icon = v.icon;
                  const isActive = activeView === v.id;
                  return (
                    <button
                      key={v.id}
                      onClick={() => handleSelectView(v.id)}
                      aria-pressed={isActive}
                      className={`flex items-center justify-center gap-1.5 py-2 text-sm font-semibold rounded-lg transition-colors ${FOCUS_RING} ${
                        isActive ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {v.short}
                    </button>
                  );
                })}
              </div>

              {/* Section links */}
              <nav aria-label={isDe ? 'Alle Abschnitte' : 'All sections'} className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                {[...primaryLinks, ...moreLinks].map((link, i) => (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    ref={i === 0 ? firstMenuLinkRef : undefined}
                    onClick={(e) => handleLinkClick(e, link.id)}
                    aria-current={activeId === link.id ? 'location' : undefined}
                    className={`px-3 py-2.5 rounded-lg text-sm hover:text-fg hover:bg-surface-2/70 transition-colors ${FOCUS_RING} ${
                      activeId === link.id ? 'text-fg font-semibold bg-surface-2' : 'text-muted'
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              {/* Actions */}
              <div className="flex flex-wrap gap-2 pt-3 border-t border-line">
                {onOpenResume && (
                  <button
                    onClick={runAndClose(onOpenResume)}
                    className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-lg text-sm font-semibold border border-accent/40 text-accent-fg hover:text-fg transition-colors ${FOCUS_RING}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    {isDe ? 'CV (PDF)' : 'Resume (PDF)'}
                  </button>
                )}
                <button
                  onClick={runAndClose(onOpenBrief)}
                  className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-lg text-sm font-semibold border border-line-strong text-fg hover:text-fg transition-colors ${FOCUS_RING}`}
                >
                  <FileText className="w-3.5 h-3.5 text-teal" />
                  {t.recruiterBrief}
                </button>
                {onToggleLanguage && (
                  <button
                    onClick={runAndClose(onToggleLanguage)}
                    className={`sm:hidden inline-flex items-center gap-1.5 h-10 px-3 rounded-lg text-sm font-semibold border border-line-strong text-fg hover:text-fg transition-colors ${FOCUS_RING}`}
                  >
                    <Languages className="w-3.5 h-3.5 text-accent-fg" />
                    {isDe ? 'English' : 'Deutsch'}
                  </button>
                )}
                <button
                  onClick={handleToggleSound}
                  aria-pressed={soundOn}
                  className={`sm:hidden inline-flex items-center gap-1.5 h-10 px-3 rounded-lg text-sm font-semibold border border-line-strong text-fg hover:text-fg transition-colors ${FOCUS_RING}`}
                >
                  {soundOn ? <Volume2 className="w-3.5 h-3.5 text-accent-fg" /> : <VolumeX className="w-3.5 h-3.5" />}
                  Sound {soundOn ? 'on' : 'off'}
                </button>
                <a
                  href={PERSONAL_INFO.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className={`inline-flex ${ICON_BTN}`}
                  aria-label="GitHub profile"
                >
                  <Github className="w-4 h-4" />
                </a>
                <a
                  href={PERSONAL_INFO.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className={`inline-flex ${ICON_BTN}`}
                  aria-label="LinkedIn profile"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
