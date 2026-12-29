import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SERVICES, type ServiceStatus } from '../../data/missionControl';
import { scrollToSectionId } from '../../services/clientUtils';

interface Props {
  name: string;
  language: 'en' | 'de';
}

/** Three systems shown on the card; numbers come from missionControl.ts. */
const PICKS = ['rag-lab', 'taxi-demo', 'rail-delay-copilot'];

const STATUS: Record<ServiceStatus, { en: string; de: string }> = {
  live: { en: 'live', de: 'live' },
  demo: { en: 'demo', de: 'Demo' },
  local: { en: 'running', de: 'läuft' },
  'in-progress': { en: 'building', de: 'im Bau' },
};

/**
 * Hero side card in the muted Blood style: the octagon portrait (size capped so it stays calm on
 * wide screens), credentials and three systems that run, each with its measured result.
 */
export const HeroProfileCard: React.FC<Props> = ({ name, language }) => {
  const isDe = language === 'de';
  const picks = PICKS.map((id) => SERVICES.find((s) => s.id === id)).filter((s): s is (typeof SERVICES)[number] => !!s);

  return (
    <aside className="hero-card" aria-label={isDe ? 'Profil und laufende Systeme' : 'Profile and running systems'}>
      <div className="hero-card__head">
        <div className="hero-card__octa">
          <div className="hero-card__ring hero-card__octa-mask">
            <div className="hero-card__photo hero-card__octa-mask">
              <img src="./jeevan-dutta.jpg" alt={`${name}, portrait`} width={340} height={400} fetchPriority="high" decoding="async" />
            </div>
          </div>
        </div>
        <div className="min-w-0 hero-card__id">
          <p className="hero-card__kicker">
            <span aria-hidden="true">// </span>AI &amp; ML Engineer
          </p>
          <p className="hero-card__name">{name}</p>
          <p className="hero-card__meta">MSc Informatics · TU Clausthal</p>
          <p className="hero-card__meta">{isDe ? 'Hamburg · DACH · Remote' : 'Hamburg · DACH · remote'}</p>
        </div>
      </div>

      <span className="hero-card__rule" aria-hidden="true" />

      <p className="hero-card__label">{isDe ? 'Läuft gerade' : 'Running now'}</p>
      <ul className="hero-card__list">
        {picks.map((s) => (
          <li key={s.id}>
            <span className={`hero-card__dot hero-card__dot--${s.status}`} aria-hidden="true" />
            <span className="min-w-0">
              <span className="hero-card__sys">{s.name}</span>
              <span className="hero-card__res">{s.result}</span>
            </span>
            <span className="hero-card__chip">{STATUS[s.status][language]}</span>
          </li>
        ))}
      </ul>

      <a
        href="#mission-control"
        className="hero-card__more"
        onClick={(e) => {
          if (scrollToSectionId('mission-control', 8)) e.preventDefault();
        }}
      >
        <span aria-hidden="true">$ </span>
        {isDe ? `alle ${SERVICES.length} Systeme` : `all ${SERVICES.length} systems`}
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </a>
    </aside>
  );
};

export default HeroProfileCard;
