import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PROJECTS_DATA } from '../src/data/portfolioData';
import { JOURNEY, JOURNEY_IMAGES } from '../src/data/journey';
import { hasDeckPreview } from '../src/data/deckIndex';
import decksData from '../src/data/decks.generated.json';

describe('portfolio data and public assets integrity', () => {
  it('shows each project once: a hand-written card is not repeated by a generated one', () => {
    const name = (t: string) => t.split(/[:(]/)[0].trim().toLowerCase();
    const seen = new Map<string, string>();
    const repeats: string[] = [];
    for (const p of PROJECTS_DATA) {
      const n = name(p.title);
      if (seen.has(n)) repeats.push(`${seen.get(n)} = ${p.id}`);
      else seen.set(n, p.id);
    }
    expect(repeats).toEqual([]);
  });

  it('keeps personal projects classified properly outside bootcamp journey', () => {
    const elec = PROJECTS_DATA.find((p) => p.id === 'electricity-hours');
    const rail = PROJECTS_DATA.find((p) => p.id === 'rail-delay-copilot');
    const interp = PROJECTS_DATA.find((p) => p.id === 'live-interpreter');
    expect(elec?.status).toBe('Personal Project');
    expect(rail?.status).toBe('Personal Project');
    expect(interp?.status).toBe('Personal Project');

    const journeyFolders = new Set(JOURNEY.projects.map((p) => p.folder));
    expect(journeyFolders.has('electricity-hours')).toBe(false);
    expect(journeyFolders.has('rail-delay-copilot')).toBe(false);
    expect(journeyFolders.has('live-interpreter')).toBe(false);
  });

  it('ensures every referenced project image and slide deck asset exists in public/', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    for (const images of Object.values(JOURNEY_IMAGES)) {
      for (const img of images) {
        const imgPath = path.join(publicDir, img.src.replace(/^\.\//, ''));
        expect(fs.existsSync(imgPath), `Missing journey image asset: ${img.src}`).toBe(true);
      }
    }
    for (const project of PROJECTS_DATA) {
      for (const img of project.images ?? []) {
        const imgPath = path.join(publicDir, img.src.replace(/^\.\//, ''));
        expect(fs.existsSync(imgPath), `Missing image asset: ${img.src}`).toBe(true);
      }
      for (const doc of project.docs ?? []) {
        if (doc.url.endsWith('.pptx')) {
          const deckPath = path.join(publicDir, doc.url.replace(/^\.\//, ''));
          expect(fs.existsSync(deckPath), `Missing deck asset: ${doc.url}`).toBe(true);
          expect(hasDeckPreview(doc.url), `Missing registry entry for ${doc.url}`).toBe(true);
          expect(Object.prototype.hasOwnProperty.call(decksData, doc.url.replace(/^\.\//, '')), `Missing extracted outline for ${doc.url}`).toBe(true);
        }
      }
    }
  });

  it('keeps SEO files and OG social preview in public/', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    expect(fs.existsSync(path.join(publicDir, 'og-preview.png'))).toBe(true);
    expect(fs.existsSync(path.join(publicDir, 'robots.txt'))).toBe(true);
    expect(fs.existsSync(path.join(publicDir, 'sitemap.xml'))).toBe(true);
  });
});
