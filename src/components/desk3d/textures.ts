import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';

/** Project names that scroll across the monitor, so the desk doubles as a tiny portfolio index. */
export const SCREEN_PROJECTS = [
  'Rail Delay Copilot',
  'Electricity & Fuel',
  'Briefklar',
  'Northstar RAG',
  'Live Interpreter',
];

type Token = [string, string];
const KW = '#c4a5ff';
const FN = '#5fd4f4';
const STR = '#f5b45e';
const CM = '#5f8f80';
const TX = '#d6efe6';
const NUM = '#7dd3fc';

/** Fake code, one array of coloured tokens per line. Strings carry the project names. */
const CODE: Token[][] = [
  [['# build, ship, monitor', CM]],
  [['from ', KW], ['mlops ', TX], ['import ', KW], ['deploy, observe', TX]],
  [['', TX]],
  ...SCREEN_PROJECTS.flatMap((name, i): Token[][] => [
    [['def ', KW], [`ship_${i + 1}`, FN], ['():', TX]],
    [['    ', TX], ['return ', KW], ['deploy', FN], ['(', TX], [`"${name}"`, STR], [')', TX]],
    [['', TX]],
  ]),
  [['model', TX], [' = ', KW], ['train', FN], ['(', TX], ['hit_at_1', TX], ['=', KW], ['0.852', NUM], [')', TX]],
  [['observe', FN], ['(', TX], ['model', TX], [', ', TX], ['alerts', TX], ['=', KW], ['True', KW], [')', TX]],
  [['', TX]],
];

export interface ScreenTexture {
  texture: CanvasTexture;
  draw: (seconds: number) => void;
  dispose: () => void;
}

/** Monitor texture: a small canvas with scrolling code. Cheap to redraw (about 12 times a second). */
export function createScreenTexture(): ScreenTexture {
  const W = 768;
  const H = 448;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;

  const LINE = 26;
  const TOP = 44;
  const GUTTER = 54;
  let lastDraw = -1;

  const draw = (seconds: number) => {
    if (seconds - lastDraw < 0.08 && lastDraw >= 0) return;
    lastDraw = seconds;

    ctx.fillStyle = '#0b1f19';
    ctx.fillRect(0, 0, W, H);

    // Code area, scrolling upwards
    const total = CODE.length * LINE;
    const scroll = (seconds * 22) % total;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, TOP, W, H - TOP);
    ctx.clip();
    ctx.font = '600 18px "JetBrains Mono", Consolas, monospace';
    ctx.textBaseline = 'middle';
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < CODE.length; i++) {
        const y = TOP + 18 + i * LINE - scroll + pass * total;
        if (y < TOP - LINE || y > H + LINE) continue;
        ctx.fillStyle = '#3d6558';
        ctx.fillText(String(i + 1).padStart(2, ' '), 14, y);
        let x = GUTTER;
        for (const [text, color] of CODE[i]) {
          ctx.fillStyle = color;
          ctx.fillText(text, x, y);
          x += ctx.measureText(text).width;
        }
      }
    }
    ctx.restore();

    // Gutter line
    ctx.fillStyle = '#1c4034';
    ctx.fillRect(GUTTER - 10, TOP, 2, H - TOP);

    // Title bar
    ctx.fillStyle = '#12382c';
    ctx.fillRect(0, 0, W, TOP);
    ['#8b9bb0', '#f2a541', '#2dd4bf'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(24 + i * 22, TOP / 2, 6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#9fd8c6';
    ctx.font = '600 17px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('projects.py', 110, TOP / 2 + 1);

    // Blinking caret + soft scanline glow
    if (Math.floor(seconds * 2) % 2 === 0) {
      ctx.fillStyle = '#5fe8c8';
      ctx.fillRect(W - 60, H - 38, 12, 22);
    }
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(95,232,200,0.05)');
    g.addColorStop(1, 'rgba(95,232,200,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    texture.needsUpdate = true;
  };

  draw(0);
  return { texture, draw, dispose: () => texture.dispose() };
}

/** Soft radial glow (teal centre fading to nothing), used on the floor under the chair. */
export function createGlowTexture(): CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.22)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Ring halo: a conic teal-to-purple band with a soft falloff on both sides. */
export function createRingHaloTexture(): CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const cx = S / 2;
  // Radial falloff centred on r = 0.62 of the half-width (matches the ring mesh radius ratio)
  const rad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
  rad.addColorStop(0, 'rgba(255,255,255,0)');
  rad.addColorStop(0.42, 'rgba(255,255,255,0.1)');
  rad.addColorStop(0.62, 'rgba(255,255,255,0.95)');
  rad.addColorStop(0.82, 'rgba(255,255,255,0.12)');
  rad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, S, S);
  // Tint with a conic gradient (teal -> purple -> teal)
  ctx.globalCompositeOperation = 'source-in';
  const conic = ctx.createConicGradient(0, cx, cx);
  conic.addColorStop(0, '#2dd4bf');
  conic.addColorStop(0.3, '#38bdf8');
  conic.addColorStop(0.55, '#a78bfa');
  conic.addColorStop(0.8, '#c084fc');
  conic.addColorStop(1, '#2dd4bf');
  ctx.fillStyle = conic;
  ctx.fillRect(0, 0, S, S);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Floor fade: opaque in the middle, transparent at the edge, so the disc melts into the card. */
export function createFloorAlphaTexture(): CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.3, '#c8c8c8');
  g.addColorStop(1, '#000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  return new CanvasTexture(c);
}

/**
 * Leaf card: a single leaf with a lighter midrib on a transparent canvas. Used with alphaTest, so the
 * cut-out shape (not the card) shows and casts shadows.
 */
export function createLeafTexture(): CanvasTexture {
  const W = 64;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const leaf = new Path2D();
  leaf.moveTo(W / 2, H - 2);
  leaf.bezierCurveTo(W * 0.02, H * 0.72, W * 0.06, H * 0.22, W / 2, 2);
  leaf.bezierCurveTo(W * 0.94, H * 0.22, W * 0.98, H * 0.72, W / 2, H - 2);
  const g = ctx.createLinearGradient(0, H, 0, 0);
  g.addColorStop(0, '#2f8f58');
  g.addColorStop(1, '#6ad98f');
  ctx.fillStyle = g;
  ctx.fill(leaf);
  ctx.strokeStyle = 'rgba(214,255,226,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2, H - 4);
  ctx.quadraticCurveTo(W * 0.53, H * 0.5, W / 2, 10);
  ctx.stroke();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
