import type { CreatorProfile, Planet } from './types';

const STORY_THEME_HEX: Record<string, string> = {
  emerald: '#34d399',
  rose: '#fb7185',
  amber: '#fbbf24',
  violet: '#a78bfa',
  cyan: '#22d3ee',
  indigo: '#818cf8',
  fuchsia: '#e879f9',
  sky: '#38bdf8',
};

/** Dessine la carte « Story » (1080 × 1920) à partager sur les réseaux. */
export function drawStoryCard({
  creator,
  planets,
  accentColor,
  urlText,
}: {
  creator: CreatorProfile;
  planets: Planet[];
  accentColor: string;
  urlText: string;
}): HTMLCanvasElement {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponible');

  // Deep space background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#020617');
  bg.addColorStop(0.5, '#070b24');
  bg.addColorStop(1, '#020617');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Nebula tinted with creator accentColor
  const neb = ctx.createRadialGradient(W / 2, H * 0.46, 40, W / 2, H * 0.46, 620);
  neb.addColorStop(0, `${accentColor}55`);
  neb.addColorStop(0.45, `${accentColor}22`);
  neb.addColorStop(1, 'rgba(2,6,23,0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, W, H);

  // Starfield
  for (let i = 0; i < 140; i++) {
    const sx = ((i * 7919) % W);
    const sy = ((i * 6271) % H);
    const sr = (i % 3) * 0.9 + 0.8;
    ctx.fillStyle = i % 5 === 0 ? accentColor : 'rgba(255,255,255,0.8)';
    ctx.globalAlpha = 0.25 + ((i * 17) % 75) / 100;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Top brand badge
  ctx.font = '800 32px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e0f2fe';
  ctx.fillText('✦  ORB  ✦', W / 2, 160);

  // Solar system center
  const cx = W / 2;
  const cy = H * 0.46;
  const rings = [180, 290, 400];
  rings.forEach((r, idx) => {
    ctx.save();
    ctx.strokeStyle = idx === 0 ? `${accentColor}66` : 'rgba(148,163,184,0.28)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 14]);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // Central star glow
  const starGlow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 145);
  starGlow.addColorStop(0, '#ffffff');
  starGlow.addColorStop(0.35, accentColor);
  starGlow.addColorStop(1, 'rgba(2,6,23,0)');
  ctx.fillStyle = starGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, 145, 0, Math.PI * 2);
  ctx.fill();

  // Central star core
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 42px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((creator.shortName || creator.handle.slice(0, 3)).toUpperCase(), cx, cy);

  // Active planets on orbits
  const displayPlanets = planets.slice(0, 9);
  displayPlanets.forEach((p, i) => {
    const ringR = rings[i % rings.length];
    const angle = (i / Math.max(1, displayPlanets.length)) * Math.PI * 2 - Math.PI / 2;
    const px = cx + Math.cos(angle) * ringR;
    const py = cy + Math.sin(angle) * ringR;
    const pCol = STORY_THEME_HEX[p.theme] || '#38bdf8';

    // Planet glow
    const pg = ctx.createRadialGradient(px, py, 6, px, py, 56);
    pg.addColorStop(0, '#ffffff');
    pg.addColorStop(0.45, pCol);
    pg.addColorStop(1, 'rgba(2,6,23,0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(px, py, 56, 0, Math.PI * 2);
    ctx.fill();

    // Planet sphere
    ctx.fillStyle = pCol;
    ctx.beginPath();
    ctx.arc(px, py, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Planet label
    ctx.font = '700 24px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(p.label.slice(0, 14), px, py + 34);
  });

  // Creator Name & Bio
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 68px system-ui, -apple-system, sans-serif';
  ctx.fillText(creator.handle.slice(0, 22), W / 2, H * 0.77);

  if (creator.bio) {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 32px system-ui, -apple-system, sans-serif';
    const bioShort = creator.bio.length > 48 ? `${creator.bio.slice(0, 48)}…` : creator.bio;
    ctx.fillText(bioShort, W / 2, H * 0.815);
  }

  // Bottom URL Pill (safe rounded rect for all mobile browsers / WebViews)
  const pillW = 680;
  const pillH = 104;
  const pillX = (W - pillW) / 2;
  const pillY = H * 0.855;
  const pillR = 52;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(pillX + pillR, pillY);
  ctx.lineTo(pillX + pillW - pillR, pillY);
  ctx.quadraticCurveTo(pillX + pillW, pillY, pillX + pillW, pillY + pillR);
  ctx.lineTo(pillX + pillW, pillY + pillH - pillR);
  ctx.quadraticCurveTo(pillX + pillW, pillY + pillH, pillX + pillW - pillR, pillY + pillH);
  ctx.lineTo(pillX + pillR, pillY + pillH);
  ctx.quadraticCurveTo(pillX, pillY + pillH, pillX, pillY + pillH - pillR);
  ctx.lineTo(pillX, pillY + pillR);
  ctx.quadraticCurveTo(pillX, pillY, pillX + pillR, pillY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 38px ui-monospace, SFMono-Regular, monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText(urlText, W / 2, pillY + pillH / 2);
  return canvas;
}
