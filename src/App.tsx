/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useState, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { MotionConfig } from 'framer-motion';
import { TargetRole } from './types';
import { scrollToSectionId } from './services/clientUtils';
import { safeJsonParse } from './utils/security';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { MarqueeRibbon } from './components/ui/MarqueeRibbon';
import { RecruiterCommandPalette } from './components/RecruiterCommandPalette';
import { FloatingNavDock } from './components/FloatingNavDock';
import { ContactPrefill } from './services/contactActions';
import { RoleFilterBar } from './components/RoleFilterBar';
import { ContactModal } from './components/ContactModal';
import { Reveal } from './components/ui/Reveal';
import { LazySection } from './components/ui/LazySection';
import { Footer } from './components/Footer';

// Everything below the hero is split into its own chunk and mounted when it nears the viewport (see LazySection).
const BloodSection = lazy(() => import('./components/blood/BloodSection').then((m) => ({ default: m.BloodSection })));
const CSPlaygroundSection = lazy(() =>
  import('./components/CSPlaygroundSection').then((m) => ({ default: m.CSPlaygroundSection })),
);
const RecruiterFastTrackSection = lazy(() =>
  import('./components/RecruiterFastTrackSection').then((m) => ({ default: m.RecruiterFastTrackSection })),
);
const MissionControl = lazy(() =>
  import('./components/MissionControl').then((m) => ({ default: m.MissionControl })),
);
const LearningMap = lazy(() =>
  import('./components/LearningMap').then((m) => ({ default: m.LearningMap })),
);
const ResearchVisualsSection = lazy(() =>
  import('./components/ResearchVisualsSection').then((m) => ({ default: m.ResearchVisualsSection })),
);
const NeuefischeJourney = lazy(() =>
  import('./components/NeuefischeJourney').then((m) => ({ default: m.NeuefischeJourney })),
);
const AboutSection = lazy(() =>
  import('./components/AboutSection').then((m) => ({ default: m.AboutSection })),
);
const EducationSection = lazy(() =>
  import('./components/EducationSection').then((m) => ({ default: m.EducationSection })),
);
const MasterThesisSection = lazy(() =>
  import('./components/MasterThesisSection').then((m) => ({ default: m.MasterThesisSection })),
);
const ProjectsSection = lazy(() =>
  import('./components/ProjectsSection').then((m) => ({ default: m.ProjectsSection })),
);
const SkillsSection = lazy(() =>
  import('./components/SkillsSection').then((m) => ({ default: m.SkillsSection })),
);
const ExperienceTimeline = lazy(() =>
  import('./components/ExperienceTimeline').then((m) => ({ default: m.ExperienceTimeline })),
);
const CareerTrajectoryChartSection = lazy(() =>
  import('./components/CareerTrajectoryChartSection').then((m) => ({ default: m.CareerTrajectoryChartSection })),
);
const AcademicReferenceSection = lazy(() =>
  import('./components/AcademicReferenceSection').then((m) => ({ default: m.AcademicReferenceSection })),
);
const InteractiveArchitectureStudio = lazy(() =>
  import('./components/graphics/InteractiveArchitectureStudio').then((m) => ({ default: m.InteractiveArchitectureStudio })),
);
const JeevanChatbot = lazy(() =>
  import('./components/JeevanChatbot').then((m) => ({ default: m.JeevanChatbot })),
);
const TechNewsSection = lazy(() =>
  import('./components/TechNewsSection').then((m) => ({ default: m.TechNewsSection })),
);
const PortfolioTracker = lazy(() =>
  import('./components/PortfolioTracker').then((m) => ({ default: m.PortfolioTracker })),
);
const ClassicPortfolioView = lazy(() =>
  import('./components/ClassicPortfolioView').then((m) => ({ default: m.ClassicPortfolioView })),
);
const ExecutiveBriefModal = lazy(() =>
  import('./components/ExecutiveBriefModal').then((m) => ({ default: m.ExecutiveBriefModal })),
);
const ResumeExportModal = lazy(() =>
  import('./components/ResumeExportModal').then((m) => ({ default: m.ResumeExportModal })),
);
const GitHubSyncModal = lazy(() =>
  import('./components/GitHubSyncModal').then((m) => ({ default: m.GitHubSyncModal })),
);

const VALID_ROLES = new Set<TargetRole>(['all', 'ai-ml', 'it-devops', 'observability', 'data-eng']);
const VALID_TRACKS = new Set(['ai-agents', 'mlops-data', 'fde-fullstack', 'observability-systems']);

export default function App() {
  const initialParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const paramRole = initialParams?.get('role') as TargetRole | null;
  const paramTrack = initialParams?.get('track');
  const paramLang = initialParams?.get('lang');

  const [activeView, setActiveView] = useState<'showcase' | 'classic' | 'tracker'>('showcase');
  const [activeRole, setActiveRole] = useState<TargetRole>(
    paramRole && VALID_ROLES.has(paramRole) ? paramRole : 'all',
  );
  const [selectedTrack, setSelectedTrack] = useState<string>(
    paramTrack && VALID_TRACKS.has(paramTrack) ? paramTrack : 'ai-agents',
  );
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [contactPrefill, setContactPrefill] = useState<ContactPrefill | null>(null);
  const [isBriefOpen, setIsBriefOpen] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isGitHubSyncOpen, setIsGitHubSyncOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [chatbotOpenSignal, setChatbotOpenSignal] = useState(0);
  const [chatbotReady, setChatbotReady] = useState(false);
  useEffect(() => {
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const arm = () => setChatbotReady(true);
    const handle = idle ? idle(arm, { timeout: 4000 }) : window.setTimeout(arm, 2500);
    return () => {
      if (!idle) window.clearTimeout(handle);
    };
  }, []);
  // A chatbot open request (e.g. from the command palette) must work even before the idle mount.
  useEffect(() => {
    if (chatbotOpenSignal > 0) setChatbotReady(true);
  }, [chatbotOpenSignal]);

  const openContact = (prefill?: ContactPrefill) => {
    setContactPrefill(prefill ?? null);
    setIsContactOpen(true);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((open) => !open);
      } else if (!isEditable && e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setIsPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Scroll to deep-linked section hashes (e.g. #recruiter-fast-track, #master-thesis) on initial load
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return;
    const timer = window.setTimeout(() => scrollToSectionId(hash, 10), 120);
    return () => window.clearTimeout(timer);
  }, []);

  const jumpToSection = (id: string) => {
    if (activeView !== 'showcase') {
      setActiveView('showcase');
      let tries = 0;
      const retry = () => {
        if (scrollToSectionId(id, 10) || tries++ > 20) return;
        window.setTimeout(retry, 50);
      };
      window.requestAnimationFrame(() => window.setTimeout(retry, 30));
    } else {
      scrollToSectionId(id, 10);
    }
  };
  const [language, setLanguage] = useState<'en' | 'de'>(() => {
    if (paramLang === 'en' || paramLang === 'de') return paramLang;
    try {
      const stored = localStorage.getItem('jeevan_portfolio_lang');
      return stored === 'de' ? 'de' : 'en';
    } catch {
      return 'en';
    }
  });

  // Keep deep-link query params (?track=, ?role=, ?lang=) in sync when non-default
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (selectedTrack !== 'ai-agents') url.searchParams.set('track', selectedTrack);
      else url.searchParams.delete('track');
      if (activeRole !== 'all') url.searchParams.set('role', activeRole);
      else url.searchParams.delete('role');
      if (language !== 'en') url.searchParams.set('lang', language);
      else url.searchParams.delete('lang');
      const next = `${url.pathname}${url.search}${url.hash}`;
      if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
        window.history.replaceState(null, '', next);
      }
    } catch {
      // ignore history errors in sandboxed/test frames
    }
  }, [selectedTrack, activeRole, language]);

  const toggleLanguage = () => {
    setLanguage((prev) => {
      const next = prev === 'en' ? 'de' : 'en';
      try {
        localStorage.setItem('jeevan_portfolio_lang', next);
      } catch (e) {
        console.warn('Could not save language preference', e);
      }
      return next;
    });
  };

  // Theme: follow the OS until the visitor picks one with the toggle; the choice is stored and
  // written to <html data-theme>, which jd.css honours both ways.
  const prefersDark = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const stored = localStorage.getItem('jeevan_portfolio_theme');
      if (stored === 'dark' || stored === 'light') return stored;
    } catch {
      /* storage blocked */
    }
    return prefersDark() ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // While no choice is stored, keep following OS changes
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem('jeevan_portfolio_theme')) return;
      } catch {
        /* storage blocked: follow the OS */
      }
      setTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const applyTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('jeevan_portfolio_theme', next);
      } catch (e) {
        console.warn('Could not save theme preference', e);
      }
      return next;
    });
  };

  /** Switch theme; where the View Transitions API exists the new theme opens as a circle from the toggle. */
  const toggleTheme = (origin?: { x: number; y: number }) => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!doc.startViewTransition || reduce) {
      applyTheme();
      return;
    }
    const x = origin?.x ?? window.innerWidth - 40;
    const y = origin?.y ?? 32;
    const root = document.documentElement;
    root.style.setProperty('--vt-x', `${x}px`);
    root.style.setProperty('--vt-y', `${y}px`);
    root.style.setProperty('--vt-r', `${Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))}px`);
    doc.startViewTransition(() => {
      flushSync(applyTheme);
    });
  };

  // Cursor-follow light: the page spotlight (--spot-x/y on <html>) and the card spotlight (--mx/--my on
  // the hovered card). One rAF-throttled listener; touch screens and reduced motion skip it.
  useEffect(() => {
    if (!window.matchMedia?.('(hover: hover)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    const paint = () => {
      frame = 0;
      if (!last) return;
      const root = document.documentElement;
      root.style.setProperty('--spot-x', `${last.clientX}px`);
      root.style.setProperty('--spot-y', `${last.clientY}px`);
      const card = (last.target as Element | null)?.closest?.<HTMLElement>('.accent-card, .pro-spot');
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${last.clientX - r.left}px`);
        card.style.setProperty('--my', `${last.clientY - r.top}px`);
      }
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  // When a recruiter submits an opportunity from ContactModal, we can record it
  const handleOpportunitySubmitted = (opportunity: {
    company: string;
    contact: string;
    email: string;
    role: string;
    message: string;
  }) => {
    try {
      const saved = localStorage.getItem('jeevan_portfolio_pipeline');
      const existing = safeJsonParse<unknown[]>(saved, []);
      const newLead = {
        id: `lead-${Date.now()}`,
        companyName: opportunity.company,
        contactName: opportunity.contact,
        email: opportunity.email,
        roleTitle: opportunity.role,
        locationType: 'Hamburg Onsite',
        stage: 'inquiry',
        message: opportunity.message,
        salaryOrBudget: 'Market Standard',
        dateAdded: new Date().toISOString().split('T')[0],
        notes: 'Submitted via website contact form.',
      };
      localStorage.setItem('jeevan_portfolio_pipeline', JSON.stringify([newLead, ...existing]));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen flex flex-col text-fg">

      {/* Ambient background: slow amber/teal aurora + cursor spotlight (both stop under reduced motion) */}
      <div className="aurora-backdrop" aria-hidden="true">
        <div className="aurora-grid" />
      </div>
      <div className="cursor-spotlight" aria-hidden="true" />

      {/* Navigation */}
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenContact={() => openContact()}
        onOpenBrief={() => setIsBriefOpen(true)}
        onOpenResume={() => setIsResumeOpen(true)}
        onOpenGitHubSync={() => setIsGitHubSyncOpen(true)}
        onOpenPalette={() => setIsPaletteOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
        language={language}
        onToggleLanguage={toggleLanguage}
      />

      {/* Main Content Area */}
      <main id="main" tabIndex={-1} className="relative z-[2] flex-1 focus:outline-none">
        {activeView === 'showcase' ? (
          <>
            {/* Hero: one message, primary CTA, headline facts */}
            <Hero
              onOpenContact={() => openContact()}
              onOpenResume={() => setIsResumeOpen(true)}
              onOpenPalette={() => setIsPaletteOpen(true)}
              language={language}
            />

            {/* Dual-direction kinetic discipline & proof marquee */}
            <MarqueeRibbon language={language} />

            {/* Blood: the new language in four projects, in blood-lang.org's colours, with a 3D liquid */}
            <LazySection id="blood" minHeight={1100}>
              <BloodSection language={language} />
            </LazySection>

            {/* Every section below is deferred: its chunk loads when it nears the viewport or on an anchor jump. */}

            {/* Interactive CS Systems Architecture & Fault-Tolerance Playground */}
            <LazySection id="cs-playground" minHeight={900}>
              <Reveal>
                <CSPlaygroundSection language={language} />
              </Reveal>
            </LazySection>

            {/* Recruiter Fast-Track & Role-Match Engine */}
            <LazySection id="recruiter-fast-track" minHeight={900}>
              <Reveal>
                <RecruiterFastTrackSection
                  onOpenContact={openContact}
                  onOpenResume={() => setIsResumeOpen(true)}
                  onOpenBrief={() => setIsBriefOpen(true)}
                  onOpenChatbot={() => setChatbotOpenSignal((n) => n + 1)}
                  onOpenPalette={() => setIsPaletteOpen(true)}
                  selectedTrack={selectedTrack}
                  onSelectTrack={setSelectedTrack}
                  language={language}
                />
              </Reveal>
            </LazySection>

            {/* neuefische bootcamp journey: generated from ~/Projects/project-notes (see src/data/journey.ts) */}
            <LazySection id="neuefische-journey" minHeight={1200}>
              <NeuefischeJourney language={language} />
            </LazySection>

            {/* Learning map: the journey's projects as a neural network, layer = stage (src/data/learningMap.ts) */}
            <LazySection id="learning-map" minHeight={800}>
              <LearningMap language={language} />
            </LazySection>

            {/* Mission Control: flagship systems as monitored services, with case files (src/data/missionControl.ts) */}
            <LazySection id="mission-control" minHeight={900}>
              <MissionControl language={language} />
            </LazySection>

            {/* About & Dual Foundation Section */}
            <LazySection id="about" minHeight={700}>
              <Reveal>
                <AboutSection language={language} />
              </Reveal>
            </LazySection>

            {/* Interactive research visualisations (VLSI, LSTM, IoT), moved out of the hero */}
            <LazySection id="research-visuals" minHeight={700}>
              <ResearchVisualsSection language={language} />
            </LazySection>

            {/* University Education & Master's Thesis Research Project */}
            <LazySection id="education" minHeight={600}>
              <Reveal>
                <EducationSection language={language} />
              </Reveal>
            </LazySection>

            {/* Master's Thesis Dedicated Deep-Dive Block (TU Clausthal & Prof. Dr. Christian Siemers) */}
            <LazySection id="master-thesis" minHeight={800}>
              <Reveal>
                <MasterThesisSection
                  onOpenContact={() => openContact()}
                  onOpenChatbot={() => setChatbotOpenSignal((n) => n + 1)}
                  language={language}
                />
              </Reveal>
            </LazySection>

            {/* Role filter: tailors the Projects and Skills sections below */}
            <RoleFilterBar activeRole={activeRole} setActiveRole={setActiveRole} language={language} />

            {/* Projects with Real-World Industrial & AI Impact */}
            <LazySection id="projects" minHeight={1400}>
              <Reveal>
                <ProjectsSection activeRole={activeRole} language={language} />
              </Reveal>
            </LazySection>

            {/* Comprehensive Skills & Verified Certifications */}
            <LazySection id="skills" minHeight={900}>
              <Reveal>
                <SkillsSection activeRole={activeRole} language={language} />
              </Reveal>
            </LazySection>

            {/* Experience & Academic Trajectory (WaDaCon & TU Clausthal) */}
            <LazySection id="experience" minHeight={900}>
              <Reveal>
                <ExperienceTimeline />
              </Reveal>
            </LazySection>

            {/* Career Progression Trajectory & Impact Growth Line Chart (Recharts loads with this section only) */}
            <LazySection id="career-trajectory" minHeight={700}>
              <Reveal>
                <CareerTrajectoryChartSection language={language} />
              </Reveal>
            </LazySection>

            {/* Academic Reference & Research Supervised by Prof. Dr. Christian Siemers */}
            <LazySection id="academic-reference" minHeight={600}>
              <Reveal>
                <AcademicReferenceSection />
              </Reveal>
            </LazySection>

            {/* Interactive Industrial Observability & System Architecture Studio */}
            <LazySection id="observability" minHeight={900}>
              <Reveal>
                <InteractiveArchitectureStudio language={language} />
              </Reveal>
            </LazySection>

            {/* Dedicated Technology News & Google Search Grounding Block */}
            <LazySection id="tech-news" minHeight={700}>
              <Reveal>
                <TechNewsSection language={language} />
              </Reveal>
            </LazySection>
          </>
        ) : activeView === 'classic' ? (
          /* Jeevan's Integrated Original / Classic Developer Portfolio */
          <Suspense fallback={<div className="max-w-7xl mx-auto px-6 py-20 text-sm text-muted">Loading view…</div>}>
            <ClassicPortfolioView
              onOpenContact={() => setIsContactOpen(true)}
              onOpenBrief={() => setIsBriefOpen(true)}
              onOpenResume={() => setIsResumeOpen(true)}
              language={language}
            />
          </Suspense>
        ) : (
          /* Dedicated Recruiter & Portfolio Tracker Hub */
          <div className="py-6">
            <Suspense fallback={<div className="max-w-7xl mx-auto px-6 py-20 text-sm text-muted">Loading tracker…</div>}>
              <PortfolioTracker
                onOpenContact={() => setIsContactOpen(true)}
                onOpenBrief={() => setIsBriefOpen(true)}
              />
            </Suspense>
          </div>
        )}
      </main>

      {/* Footer */}
      <div className="relative z-[2]">
        <Footer
          onOpenContact={() => openContact()}
          onOpenBrief={() => setIsBriefOpen(true)}
          language={language}
        />
      </div>

      {/* AI Portfolio Career Chatbot: its chunk loads once the page is idle (or on an anchor jump), never in the first paint */}
      {chatbotReady && (
        <Suspense fallback={null}>
          <JeevanChatbot
            onOpenContact={() => openContact()}
            onOpenBrief={() => setIsBriefOpen(true)}
            onJumpToSection={jumpToSection}
            openSignal={chatbotOpenSignal}
            language={language}
          />
        </Suspense>
      )}

      {/* Floating Quick-Reachability & Navigation Dock */}
      <FloatingNavDock
        onOpenResume={() => setIsResumeOpen(true)}
        onOpenContact={() => openContact()}
        onOpenPalette={() => setIsPaletteOpen(true)}
        language={language}
      />

      {/* Global Cmd+K / Ctrl+K Recruiter Command Palette */}
      <RecruiterCommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        onOpenContact={openContact}
        onOpenResume={() => setIsResumeOpen(true)}
        onOpenBrief={() => setIsBriefOpen(true)}
        onOpenChatbot={() => setChatbotOpenSignal((n) => n + 1)}
        onJumpToSection={jumpToSection}
        language={language}
      />

      {/* Modals */}
      <ContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        prefill={contactPrefill}
        language={language}
        onOpportunitySubmitted={handleOpportunitySubmitted}
      />

      {isBriefOpen && (
        <Suspense fallback={null}>
          <ExecutiveBriefModal
            isOpen={isBriefOpen}
            onClose={() => setIsBriefOpen(false)}
            language={language}
          />
        </Suspense>
      )}

      {isResumeOpen && (
        <Suspense fallback={null}>
          <ResumeExportModal
            isOpen={isResumeOpen}
            onClose={() => setIsResumeOpen(false)}
            language={language}
          />
        </Suspense>
      )}

      {isGitHubSyncOpen && (
        <Suspense fallback={null}>
          <GitHubSyncModal
            isOpen={isGitHubSyncOpen}
            onClose={() => setIsGitHubSyncOpen(false)}
            language={language}
          />
        </Suspense>
      )}

    </div>
    </MotionConfig>
  );
}
