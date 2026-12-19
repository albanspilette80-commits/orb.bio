import { NextRequest, NextResponse } from 'next/server';

const BLOCKED_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^0\./,
  /^169\.254\./,
  /\.local$/i,
];

const IGNORE_URL_PATTERNS = [
  /linktr\.ee\/(s\/|register|login|terms|privacy|help|blog|discover|marketplace)/i,
  /beacons\.ai\/(i\/|signup|login|terms|privacy|pricing)/i,
  /onetrust\.com|cookiebot\.com|google-analytics\.com|googletagmanager\.com/i,
  /mailto:|tel:|javascript:/i,
];

function classifyLink(url: string, rawLabel: string) {
  const u = url.toLowerCase();
  const label = rawLabel.trim().slice(0, 22) || new URL(url).hostname.replace(/^www\./, '');
  if (/spotify|apple\.com\/.*music|deezer|soundcloud|tidal|bandcamp/.test(u)) {
    return { label: label || 'Musique', category: 'Musique', theme: 'emerald' as const };
  }
  if (/youtube|youtu\.be|twitch|tiktok|vimeo/.test(u)) {
    return { label: label || 'Vidéo', category: 'Vidéo', theme: 'crimson' as const };
  }
  if (/instagram|twitter|x\.com|threads|facebook|snapchat|linkedin/.test(u)) {
    return { label: label || 'Réseaux', category: 'Réseaux', theme: 'royal' as const };
  }
  if (/shop|store|merch|shopify|etsy|bigcartel|gumroad|ticket|billet|shotgun|dice\.fm/.test(u)) {
    return { label: label || 'Boutique', category: 'Boutique', theme: 'amber' as const };
  }
  return { label, category: 'Liens', theme: 'cyber' as const };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { url?: string };
    let rawUrl = String(body?.url || '').trim();
    if (!rawUrl) {
      return NextResponse.json({ error: 'Colle une URL Linktree, Beacons ou bio.' }, { status: 400 });
    }
    if (!/^https?:\/\//i.test(rawUrl)) {
      rawUrl = `https://${rawUrl}`;
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return NextResponse.json({ error: 'URL invalide.' }, { status: 400 });
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return NextResponse.json({ error: 'Protocole non autorisé.' }, { status: 400 });
    }
    if (BLOCKED_HOST_PATTERNS.some((re) => re.test(parsed.hostname))) {
      return NextResponse.json({ error: 'Domaine non autorisé.' }, { status: 400 });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    const res = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; ORBImporter/1.0; +https://orb-bio.vercel.app)',
        Accept: 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
    });
    clearTimeout(timer);

    if (!res.ok) {
      return NextResponse.json(
        { error: `Impossible de lire cette page (HTTP ${res.status}).` },
        { status: 422 }
      );
    }

    const html = (await res.text()).slice(0, 450_000);
    const anchorRegex = /<a\b[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    const seen = new Set<string>();
    const results: Array<{
      url: string;
      label: string;
      category: string;
      theme: 'emerald' | 'crimson' | 'royal' | 'amber' | 'cyber';
    }> = [];

    let match: RegExpExecArray | null;
    while ((match = anchorRegex.exec(html)) !== null && results.length < 8) {
      const href = match[1].trim();
      if (seen.has(href)) continue;
      if (IGNORE_URL_PATTERNS.some((re) => re.test(href))) continue;
      try {
        const hUrl = new URL(href);
        if (hUrl.hostname === parsed.hostname && hUrl.pathname.length <= 2) continue;
      } catch {
        continue;
      }
      const textOnly = match[2]
        .replace(/<[^>]+>/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
      if (!textOnly && results.length >= 4) continue;

      seen.add(href);
      const info = classifyLink(href, textOnly);
      results.push({ url: href, ...info });
    }

    if (results.length === 0) {
      return NextResponse.json(
        { error: 'Aucun lien public trouvé sur cette page (essaie un autre lien bio).' },
        { status: 404 }
      );
    }

    return NextResponse.json({ links: results });
  } catch {
    return NextResponse.json(
      { error: 'Impossible d’importer cette page pour le moment.' },
      { status: 500 }
    );
  }
}
