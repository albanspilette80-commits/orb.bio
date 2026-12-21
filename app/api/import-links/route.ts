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
  /linktr\.ee\/(s\/|register|login|terms|privacy|help|blog|discover|marketplace|admin|about)/i,
  /beacons\.ai\/(i\/|signup|login|terms|privacy|pricing|about)/i,
  /bento\.me\/(login|signup|terms|privacy)/i,
  /onetrust\.com|cookiebot\.com|google-analytics\.com|googletagmanager\.com|sentry\.io|cloudflare\.com|w3\.org|schema\.org/i,
  /\.(css|js|png|jpg|jpeg|webp|svg|ico|woff2?|json|xml)(\?|$)/i,
  /mailto:|tel:|javascript:/i,
];

function classifyLink(url: string, rawLabel: string) {
  const u = url.toLowerCase();
  let hostLabel = 'Lien';
  try {
    hostLabel = new URL(url).hostname.replace(/^www\./, '');
  } catch {
    hostLabel = 'Lien';
  }
  const cleanLabel = rawLabel
    .replace(/\\u[\da-fA-F]{4}/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 22);
  const label = cleanLabel || hostLabel;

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
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(parsed.toString(), {
      signal: controller.signal,
      cache: 'no-store',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8',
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

    const html = (await res.text()).slice(0, 650_000);
    const seen = new Set<string>();
    const results: Array<{
      url: string;
      label: string;
      category: string;
      theme: 'emerald' | 'crimson' | 'royal' | 'amber' | 'cyber';
    }> = [];

    const pushCandidate = (rawHref: string, rawLabel: string) => {
      if (results.length >= 8) return;
      let href = rawHref.replace(/\\\//g, '/').trim();
      if (!href || href.startsWith('#')) return;
      if (href.startsWith('/')) {
        href = `${parsed.origin}${href}`;
      }
      if (!/^https?:\/\//i.test(href)) return;
      if (IGNORE_URL_PATTERNS.some((re) => re.test(href))) return;
      let hUrl: URL;
      try {
        hUrl = new URL(href);
        if (hUrl.hostname === parsed.hostname && hUrl.pathname.length <= 2) return;
      } catch {
        return;
      }
      const normKey = `${hUrl.hostname}${hUrl.pathname}`.replace(/\/$/, '').toLowerCase();
      if (seen.has(normKey)) return;
      seen.add(normKey);
      const info = classifyLink(href, rawLabel);
      results.push({ url: href, ...info });
    };

    // 1. Extraction JSON embarqué (Linktree __NEXT_DATA__, Beacons, Bento, Solo.to, Bio.link...)
    const jsonPairRegex =
      /"(?:title|label|name)"\s*:\s*"([^"]{1,80})"[^}]{0,260}?"(?:url|href|link)"\s*:\s*"(https?:\\?\/\\?\/[^"]+)"/gi;
    let jMatch: RegExpExecArray | null;
    while ((jMatch = jsonPairRegex.exec(html)) !== null && results.length < 8) {
      pushCandidate(jMatch[2], jMatch[1]);
    }

    const jsonPairRevRegex =
      /"(?:url|href|link)"\s*:\s*"(https?:\\?\/\\?\/[^"]+)"[^}]{0,260}?"(?:title|label|name)"\s*:\s*"([^"]{1,80})"/gi;
    while ((jMatch = jsonPairRevRegex.exec(html)) !== null && results.length < 8) {
      pushCandidate(jMatch[1], jMatch[2]);
    }

    // 2. Extraction HTML classique (<a href="...">)
    const anchorRegex = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let match: RegExpExecArray | null;
    while ((match = anchorRegex.exec(html)) !== null && results.length < 8) {
      pushCandidate(match[1], match[2]);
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
