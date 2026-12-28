import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Sparkles,
  Bot,
  User,
  Mail,
  Copy,
  Check,
  Minus,
  Maximize2,
  Minimize2,
  RotateCcw,
  ChevronDown,
  ArrowUpRight,
  Database,
} from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { copyText } from '../services/clientUtils';
import { ui } from '../services/uiClasses';
import { type ChatbotReply, type RagCitation } from '../services/portfolioRag';
import { answerWithFallback, type ReplySource } from '../services/chatClient';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  citations?: RagCitation[];
  followUps?: string[];
  ragTrace?: ChatbotReply['ragTrace'];
  quickActions?: { label: string; action: () => void }[];
  /** 'local' means the Worker was unavailable and the built-in answerer replied. */
  source?: ReplySource;
}

interface JeevanChatbotProps {
  onOpenContact: () => void;
  onOpenBrief: () => void;
  onJumpToSection?: (id: string) => void;
  /** Incremented by the parent to open the chat from elsewhere on the page */
  openSignal?: number;
  language?: 'en' | 'de';
}

function getWelcomeText(isDe: boolean): string {
  if (isDe) {
    return `Willkommen bei Jeevans Hybrid-RAG-Karriere- & Systemassistenten.

Ich antworte ausschließlich aus Jeevans verifiziertem Portfolio (Suche mit **BM25 + Subword-Vektor-Ähnlichkeit**, formuliert von einem Sprachmodell) über alle Projekte, Stationen, die Masterarbeit und Zertifikate:

• **KI- & MLOps-Systeme**: Electricity & Fuel (107 Tests, Conformal Quantile), Rail Delay Copilot (Planer auf 174,5 Mio. Halten, 200 Tests), RAG Lab (MRR@5 0,89), Warden (31 MCP-Tools) & Bae (2.000+ Tests).
• **Masterarbeit (TU Clausthal)**: Deterministischer 4-Node-ZanderLink-Bus (<12 µs Reaktionszeit, VHDL/Vivado) bei Prof. Dr. Christian Siemers.
• **Berufserfahrung**: WaDaCon GmbH (−60 % MTTR mit Grafana/InfluxDB, Teleport SSH), Cogent Networks, RadicalX & Avast.
• **Stellen-Abgleich (JD Match)**: Fügen Sie Anforderungen ein (z. B. "Python, FastAPI, MLflow, Docker, Prometheus") für einen direkten Nachweis-Check.`;
  }

  return `Welcome to Jeevan Dutta's Hybrid RAG Portfolio Assistant.

I answer only from Jeevan's verified portfolio (retrieval with **BM25 + subword vector similarity**, phrased by a language model) across all systems, work experience, thesis research, bootcamp repos, and credentials:

• **Personal AI & MLOps Systems**: Electricity & fuel forecasting (107 tests, conformal bands), Rail Delay Copilot (planner on 174.5 M stops, 200 tests), RAG Lab (MRR@5 0.89), Warden (31 MCP tools) & Bae (2,000+ tests).
• **Master’s Thesis (TU Clausthal)**: Synchronous 4-Node ZanderLink FPGA network (<12 µs deterministic reaction, zero jitter) under Prof. Dr. Christian Siemers.
• **Production Track Record**: WaDaCon GmbH (60% faster MTTR with Grafana/InfluxDB), Cogent Networks, RadicalX & Avast Technologies.
• **Job Description Matcher**: Paste role requirements (e.g. "Python, FastAPI, Docker, MLflow, Prometheus") to inspect exact portfolio evidence.`;
}

/** Renders safe inline **bold** segments without using innerHTML. */
function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={idx} className="font-semibold text-fg">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    ),
  );
}

export const JeevanChatbot: React.FC<JeevanChatbotProps> = ({
  onOpenContact,
  onOpenBrief,
  onJumpToSection,
  openSignal = 0,
  language = 'en',
}) => {
  const isDe = language === 'de';
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [expandedSources, setExpandedSources] = useState<Record<string, boolean>>({});
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const typingTimer = useRef<number | undefined>(undefined);
  const requestSeq = useRef(0);

  useEffect(() => () => window.clearTimeout(typingTimer.current), []);

  useEffect(() => {
    if (openSignal > 0) {
      setIsOpen(true);
      setIsMinimized(false);
      setHasUnread(false);
    }
  }, [openSignal]);

  // Focus the input whenever the chat window is shown
  useEffect(() => {
    if (isOpen && !isMinimized) {
      const t = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 50);
      return () => window.clearTimeout(t);
    }
  }, [isOpen, isMinimized]);

  const closeChat = () => {
    setIsOpen(false);
    setIsMinimized(false);
    window.setTimeout(() => launcherRef.current?.focus(), 0);
  };

  const makeWelcomeMessage = (de: boolean): ChatMessage => ({
    id: 'welcome-1',
    sender: 'bot',
    text: getWelcomeText(de),
    timestamp: de ? 'Gerade eben' : 'Just now',
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => [makeWelcomeMessage(isDe)]);

  // Keep welcome card synchronized if user toggles EN <-> DE before asking anything
  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome-1' ? [makeWelcomeMessage(isDe)] : prev,
    );
  }, [isDe]);

  const presetQuestions = isDe
    ? [
        'Welche Rollen sucht Jeevan aktuell?',
        'Wie funktioniert Conformal Prediction im Strom-Projekt?',
        'Passend für: Python, FastAPI, MLflow, Docker, RAG',
        'Infos zu ZanderLink & <12 µs Masterarbeit',
        'Was hat Jeevan bei WaDaCon GmbH aufgebaut?',
        'Alle verifizierten Zertifikate zeigen',
      ]
    : [
        'What roles is Jeevan open to?',
        'Explain conformal prediction & MLflow in Electricity Hours',
        'Match JD: Python, FastAPI, MLflow, Docker, Prometheus',
        'How does Rail Delay Copilot catch-my-train work?',
        'Explain ZanderLink CRC-5 & <12 µs thesis math',
        'What did he build at WaDaCon GmbH?',
      ];

  const scrollToBottom = () => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    } else {
      messagesEndRef.current?.scrollIntoView?.({ behavior: 'auto' });
    }
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
      setHasUnread(false);
    }
  }, [isOpen, isMinimized, messages, isTyping]);

  const handleCopyEmail = async () => {
    if (await copyText(PERSONAL_INFO.email)) {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const handleCopyMessage = async (id: string, text: string) => {
    if (await copyText(text)) {
      setCopiedMsgId(id);
      window.setTimeout(() => setCopiedMsgId((cur) => (cur === id ? null : cur)), 1800);
    }
  };

  const jumpToCitation = (citation: RagCitation) => {
    if (!onJumpToSection) return;
    closeChat();
    const target = document.getElementById(citation.targetId) ? citation.targetId : citation.fallbackTargetId;
    onJumpToSection(target);
  };

  const getQuickActions = (query: string, reply: ChatbotReply): ChatMessage['quickActions'] => {
    const actions: NonNullable<ChatMessage['quickActions']> = [];
    const q = query.toLowerCase();
    const answer = reply.text;
    if (
      reply.intent === 'resume' ||
      /executive brief|resume|\bcv\b|brief|lebenslauf/i.test(answer) ||
      /resume|\bcv\b|brief|pdf|lebenslauf/.test(q)
    ) {
      actions.push({ label: isDe ? 'Kurzprofil öffnen' : 'Open executive brief', action: onOpenBrief });
    }
    if (
      reply.intent === 'contact' ||
      reply.intent === 'jd-match' ||
      /schedule|interview|contact|reach jeevan|vereinbar|kontakt/i.test(answer)
    ) {
      actions.push({ label: isDe ? 'Jeevan kontaktieren' : 'Contact Jeevan', action: onOpenContact });
    }
    if (onJumpToSection && (/electricity|fuel|rail|rag|warden|bae|playground/i.test(q) || /electricity|rail delay|rag lab|warden/i.test(answer))) {
      actions.push({
        label: isDe ? 'Systeme-Playground' : 'Open Systems Playground',
        action: () => {
          closeChat();
          onJumpToSection('cs-playground');
        },
      });
    }
    if (onJumpToSection && (reply.intent === 'roles' || reply.intent === 'jd-match')) {
      actions.push({
        label: isDe ? 'Recruiter Fast-Track' : 'Open Recruiter Fast-Track',
        action: () => {
          closeChat();
          onJumpToSection('recruiter-fast-track');
        },
      });
    }
    return actions.length ? actions : undefined;
  };

  const handleResetChat = () => {
    window.clearTimeout(typingTimer.current);
    requestSeq.current += 1;
    setIsTyping(false);
    setExpandedSources({});
    setMessages([makeWelcomeMessage(isDe)]);
    window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 40);
  };

  const handleSendMessage = (textToSend?: string) => {
    const query = (textToSend ?? inputValue).trim();
    if (!query || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: isDe ? 'Gerade eben' : 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue('');
    setIsTyping(true);

    const history = messages
      .filter((m) => m.id !== 'welcome-1')
      .map((m) => ({ sender: m.sender, text: m.text }));
    const requestId = ++requestSeq.current;
    void answerWithFallback(query, history, language).then(({ reply, source }) => {
      if (requestId !== requestSeq.current) return; // chat was reset meanwhile
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: reply.text,
        timestamp: isDe ? 'Gerade eben' : 'Just now',
        citations: reply.citations,
        followUps: reply.followUps,
        ragTrace: reply.ragTrace,
        quickActions: getQuickActions(query, reply),
        source,
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    });
  };

  return (
    <>
      {/* Floating launcher */}
      {!isOpen && (
        <div className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40">
          <button
            ref={launcherRef}
            id="chatbot-launcher-btn"
            type="button"
            onClick={() => {
              setIsOpen(true);
              setIsMinimized(false);
            }}
            aria-label={isDe ? 'Jeevans Hybrid-RAG-Assistenten öffnen' : "Open Jeevan's Hybrid RAG career assistant"}
            title={isDe ? 'Jeevans Bot fragen' : "Ask Jeevan's bot"}
            className={`group flex items-center gap-3 p-3.5 rounded-full 2xl:px-4 2xl:py-3 2xl:rounded-2xl bg-accent hover:bg-accent-hover text-on-accent font-semibold text-sm shadow-xl shadow-accent/25 active:scale-95 transition-all ${ui.focusRing}`}
          >
            <span className="relative">
              <Bot className="w-5 h-5" />
              {hasUnread && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-surface ring-2 ring-accent-fg" />}
            </span>
            <span className="text-left leading-tight hidden 2xl:block">
              <span className="block text-xs font-bold">{isDe ? 'Jeevans Hybrid-RAG-Bot' : "Ask Jeevan's RAG bot"}</span>
              <span className="block text-xs font-medium text-on-accent/80">{isDe ? 'BM25 + Vektor · JD-Check' : 'BM25 + Vector · JD Match'}</span>
            </span>
          </button>
        </div>
      )}

      {/* Minimized dock */}
      {isOpen && isMinimized && (
        <div className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-50 max-w-[calc(100vw-2rem)]">
          <div className="flex items-center gap-2 pl-3 pr-2 py-2 rounded-2xl bg-surface/95 border border-line-strong shadow-2xl backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setIsMinimized(false)}
              className={`flex items-center gap-2.5 text-left rounded-lg min-w-0 ${ui.focusRing}`}
              aria-label={isDe ? 'Chatfenster wiederherstellen' : 'Restore chat window'}
            >
              <span className="w-8 h-8 rounded-xl bg-accent flex items-center justify-center text-on-accent shrink-0">
                <Bot className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-fg truncate">{isDe ? 'Jeevans RAG-Bot' : "Jeevan's RAG bot"}</span>
                <span className="block text-xs text-muted truncate">{isDe ? 'Zum Öffnen klicken' : 'Click to restore'}</span>
              </span>
            </button>

            <div className="flex items-center gap-0.5 border-l border-line pl-1.5">
              <button
                type="button"
                onClick={() => {
                  setIsMinimized(false);
                  setIsMaximized(true);
                }}
                aria-label="Maximize chat window"
                title="Maximize"
                className={`${ui.iconBtn} !h-8 !w-8`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={closeChat} aria-label="Close chat" title="Close" className={`${ui.iconBtn} !h-8 !w-8`}>
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chat window */}
      {isOpen && !isMinimized && (
        <div
          role="dialog"
          aria-label={isDe ? 'Jeevans Hybrid-RAG Karriereassistent' : "Jeevan's Hybrid RAG career assistant"}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              closeChat();
            }
          }}
          className={`fixed z-50 rounded-2xl bg-surface border border-line-strong/80 shadow-2xl flex flex-col overflow-hidden ${
            isMaximized
              ? 'inset-2 sm:inset-6 max-w-5xl mx-auto'
              : 'inset-x-2 bottom-2 top-16 sm:top-auto sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-[440px] sm:h-[640px] sm:max-h-[86vh]'
          }`}
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-line flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-accent flex items-center justify-center text-on-accent shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-semibold text-fg font-display truncate">
                    {isDe ? 'Jeevans RAG-Bot' : "Jeevan's RAG bot"}
                  </h3>
                  <span className="rounded-md border border-accent/35 bg-accent/10 px-1.5 py-0.5 text-[10px] font-mono text-accent-fg shrink-0">
                    BM25+Vec
                  </span>
                </div>
                <p className="text-xs text-muted truncate flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                  {isDe ? 'Sofort verfügbar · Deutschland' : 'Available immediately · Germany'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              {messages.length > 1 && (
                <button
                  id="chatbot-reset-btn"
                  type="button"
                  onClick={handleResetChat}
                  aria-label={isDe ? 'Unterhaltung zurücksetzen' : 'Reset conversation'}
                  title={isDe ? 'Neu starten' : 'Reset chat'}
                  className={`${ui.iconBtn} !h-8 !w-8`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                id="chatbot-minimize-btn"
                type="button"
                onClick={() => setIsMinimized(true)}
                aria-label="Minimize chat"
                title="Minimize"
                className={`${ui.iconBtn} !h-8 !w-8`}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                id="chatbot-maximize-btn"
                type="button"
                onClick={() => setIsMaximized(!isMaximized)}
                aria-label={isMaximized ? 'Restore chat size' : 'Maximize chat'}
                title={isMaximized ? 'Restore size' : 'Maximize'}
                className={`${ui.iconBtn} !h-8 !w-8 hidden sm:inline-flex`}
              >
                {isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                id="chatbot-close-btn"
                type="button"
                onClick={closeChat}
                aria-label="Close chat"
                title="Close"
                className={`${ui.iconBtn} !h-8 !w-8`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={messagesContainerRef} className="flex-1 p-4 overflow-y-auto overscroll-contain space-y-3 text-[13px]" aria-live="polite">
            {messages.map((msg) => {
              const sourcesOpen = !!expandedSources[msg.id];
              return (
                <div key={msg.id} className={`flex gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.sender === 'bot' && (
                    <div className="w-6 h-6 rounded-lg bg-surface-2 border border-line-strong flex items-center justify-center text-accent-fg shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div className="max-w-[87%] space-y-2 min-w-0">
                    <div
                      className={`group/msg relative p-3 rounded-2xl leading-relaxed whitespace-pre-line break-words ${
                        msg.sender === 'user'
                          ? 'bg-accent text-on-accent font-medium rounded-tr-sm'
                          : 'bg-surface-2/80 text-fg border border-line-strong/60 rounded-tl-sm'
                      }`}
                    >
                      {msg.sender === 'bot' ? renderInlineBold(msg.text) : msg.text}
                      {msg.sender === 'bot' && msg.id !== 'welcome-1' && (
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg.id, msg.text)}
                          aria-label={isDe ? 'Antwort kopieren' : 'Copy answer'}
                          title={isDe ? 'Antwort kopieren' : 'Copy answer'}
                          className="mt-2 ml-auto flex items-center gap-1 text-[11px] font-mono text-subtle hover:text-accent-fg transition-colors"
                        >
                          {copiedMsgId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-success" aria-hidden="true" />
                              <span className="text-success">{isDe ? 'Kopiert' : 'Copied'}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>{isDe ? 'Kopieren' : 'Copy'}</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {msg.source === 'local' && (
                      <div
                        className="px-1 text-[10px] font-mono text-subtle"
                        title={isDe ? 'Der KI-Dienst ist nicht erreichbar; diese Antwort kommt aus der lokalen Suche.' : 'The AI service is unreachable; this answer comes from the built-in search.'}
                      >
                        {isDe ? 'Offline-Antworten' : 'offline answers'}
                      </div>
                    )}

                    {/* Grounded Hybrid RAG Citations Drawer */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="rounded-xl border border-line bg-bg/60 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => {
                            const opening = !sourcesOpen;
                            setExpandedSources((prev) => ({ ...prev, [msg.id]: opening }));
                            if (opening) window.setTimeout(scrollToBottom, 20);
                          }}
                          aria-expanded={sourcesOpen}
                          className="w-full px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] font-mono text-muted hover:text-fg hover:bg-surface-2/60 transition-colors"
                        >
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <Database className="w-3 h-3 text-teal shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              {isDe
                                ? `${msg.citations.length} Hybrid-RAG-Quellen`
                                : `${msg.citations.length} grounded RAG sources`}
                              {msg.ragTrace ? ` · top ${Math.round(msg.ragTrace.topHybridScore * 100)}%` : ''}
                            </span>
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 shrink-0 transition-transform ${sourcesOpen ? 'rotate-180' : ''}`}
                            aria-hidden="true"
                          />
                        </button>

                        {sourcesOpen && (
                          <div className="px-2.5 pb-2.5 pt-1 border-t border-line/70 space-y-1.5">
                            {msg.citations.map((cit) => (
                              <div
                                key={cit.id}
                                className="flex items-center justify-between gap-2 rounded-lg bg-surface-2/60 border border-line/70 px-2.5 py-1.5 text-[11px]"
                              >
                                <div className="min-w-0">
                                  <div className="font-semibold text-fg truncate">{cit.title}</div>
                                  <div className="font-mono text-[10px] text-subtle truncate">
                                    BM25 {cit.bm25Pct}% · Vec {cit.vectorPct}%
                                  </div>
                                </div>
                                {onJumpToSection && (
                                  <button
                                    type="button"
                                    onClick={() => jumpToCitation(cit)}
                                    className="inline-flex items-center gap-0.5 rounded-md border border-line-strong bg-surface px-2 py-1 text-[10px] font-mono font-semibold text-accent-fg hover:border-accent/60 shrink-0 transition-colors"
                                  >
                                    {isDe ? 'Öffnen' : 'Jump'}
                                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Quick Actions */}
                    {msg.quickActions && (
                      <div className="flex flex-wrap gap-1.5">
                        {msg.quickActions.map((qa) => (
                          <button key={qa.label} type="button" onClick={qa.action} className={`${ui.btnSecondary} !px-3 !py-1.5 !text-xs`}>
                            {qa.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Dynamic Follow-Up Chips (shown only on latest bot reply) */}
                    {msg.followUps &&
                      msg.followUps.length > 0 &&
                      messages[messages.length - 1]?.id === msg.id && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5" aria-label={isDe ? 'Folgefragen' : 'Follow-up suggestions'}>
                          {msg.followUps.map((fq) => (
                            <button
                              key={fq}
                              type="button"
                              onClick={() => handleSendMessage(fq)}
                              className="rounded-lg border border-dashed border-line-strong bg-bg/50 hover:border-accent/60 hover:text-fg px-2.5 py-1 text-[11px] text-muted transition-colors text-left"
                            >
                              {fq}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>

                  {msg.sender === 'user' && (
                    <div className="w-6 h-6 rounded-lg bg-accent/15 border border-accent/40 flex items-center justify-center text-accent-fg shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-2" aria-label="Assistant is typing">
                <div className="w-6 h-6 rounded-lg bg-surface-2 border border-line-strong flex items-center justify-center text-accent-fg shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="flex items-center gap-1 px-3 py-2.5 rounded-xl bg-surface-2/80 border border-line-strong/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested prompts */}
          <div className="px-3 py-2 border-t border-line flex items-center gap-1.5 overflow-x-auto no-scrollbar" aria-label="Suggested questions">
            <Sparkles className="w-3.5 h-3.5 text-accent-fg shrink-0" />
            {presetQuestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSendMessage(q)}
                disabled={isTyping}
                className={`px-2.5 py-1.5 rounded-lg bg-surface-2/80 hover:bg-line-strong text-xs text-muted hover:text-fg border border-line-strong/60 whitespace-nowrap transition-colors disabled:opacity-50 ${ui.focusRing}`}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-line">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <label htmlFor="chatbot-input" className="sr-only">
                {isDe ? 'Frage stellen oder Anforderungen einfügen' : 'Ask a question or paste job requirements'}
              </label>
              <input
                ref={inputRef}
                id="chatbot-input"
                type="text"
                autoComplete="off"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={
                  isDe
                    ? 'Fragen oder Stellenprofil einfügen (z. B. FastAPI, MLflow)…'
                    : 'Ask anything or paste JD (e.g. FastAPI, MLflow, RAG)…'
                }
                className={`${ui.input} flex-1 !text-[13px]`}
              />
              <button type="submit" disabled={!inputValue.trim() || isTyping} aria-label={isDe ? 'Senden' : 'Send message'} className={`${ui.btnPrimary} !p-2.5`}>
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between gap-2 mt-2 text-xs">
              <button type="button" onClick={onOpenContact} className={`${ui.btnGhost} !px-2 !py-1 text-accent-fg`}>
                <Mail className="w-3 h-3" />
                {isDe ? 'Kontakt' : 'Contact Jeevan'}
              </button>
              <button type="button" onClick={handleCopyEmail} className={`${ui.btnGhost} !px-2 !py-1`}>
                {copiedEmail ? <Check className="w-3 h-3 text-accent-fg" /> : <Copy className="w-3 h-3" />}
                {copiedEmail ? (isDe ? 'Kopiert' : 'Email copied') : (isDe ? 'E-Mail kopieren' : 'Copy email')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
