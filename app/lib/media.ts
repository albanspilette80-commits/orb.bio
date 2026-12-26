import { SITE_HOST, SITE_URL } from './site';

export function ensureSafeUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return SITE_URL;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getDomainFromUrl(rawUrl: string): string | null {
  try {
    const safe = ensureSafeUrl(rawUrl);
    if (safe.startsWith('/')) return SITE_HOST;
    const parsed = new URL(safe);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

export function resolveMediaEmbed(rawUrl?: string): { kind: 'audio' | 'iframe'; src: string; height: number } | null {
  const input = (rawUrl || '').trim();
  if (!input) return null;
  if (/^(blob:|data:audio)/i.test(input)) return { kind: 'audio', src: input, height: 54 };

  const withProto = /^https?:\/\//i.test(input) ? input : `https://${input}`;
  let u: URL;
  try {
    u = new URL(withProto);
  } catch {
    return null;
  }
  const host = u.hostname.toLowerCase();
  const full = u.toString();

  const spMatch = full.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]+)/i);
  if (spMatch) {
    return {
      kind: 'iframe',
      src: `https://open.spotify.com/embed/${spMatch[1].toLowerCase()}/${spMatch[2]}?utm_source=generator&theme=0`,
      height: spMatch[1].toLowerCase() === 'track' ? 152 : 232,
    };
  }

  const ytMatch = full.match(/(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/)|youtu\.be\/|music\.youtube\.com\/watch\?.*v=)([A-Za-z0-9_-]{11})/i);
  if (ytMatch) return { kind: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`, height: 185 };

  if (host.includes('soundcloud.com')) {
    if (host === 'w.soundcloud.com') return { kind: 'iframe', src: full, height: 120 };
    return {
      kind: 'iframe',
      src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(full)}&color=%2322d3ee&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`,
      height: 120,
    };
  }

  if (host === 'music.apple.com' || host === 'embed.music.apple.com') {
    return { kind: 'iframe', src: full.replace('://music.apple.com', '://embed.music.apple.com'), height: 150 };
  }

  const dzMatch = full.match(/deezer\.com\/(?:[a-z]{2}\/)?(track|album|playlist|artist)\/(\d+)/i);
  if (dzMatch) return { kind: 'iframe', src: `https://widget.deezer.com/widget/dark/${dzMatch[1].toLowerCase()}/${dzMatch[2]}`, height: 110 };

  const vmMatch = full.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vmMatch) return { kind: 'iframe', src: `https://player.vimeo.com/video/${vmMatch[1]}`, height: 185 };

  const ttMatch = full.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i);
  if (ttMatch) return { kind: 'iframe', src: `https://www.tiktok.com/embed/v2/${ttMatch[1]}`, height: 310 };

  if (host.includes('dropbox.com')) {
    const rawDropbox = full.replace(/[?&]dl=[01]/g, '');
    return { kind: 'audio', src: `${rawDropbox}${rawDropbox.includes('?') ? '&' : '?'}raw=1`, height: 54 };
  }

  const gdMatch = full.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i);
  if (gdMatch) return { kind: 'audio', src: `https://drive.google.com/uc?export=download&id=${gdMatch[1]}`, height: 54 };

  if (/\.(mp3|wav|ogg|m4a|aac|flac|webm)(\?|$)/i.test(full) || host.includes('supabase.co')) {
    return { kind: 'audio', src: full, height: 54 };
  }

  return { kind: 'iframe', src: full, height: 152 };
}

export function detectMusicPlatform(url: string): { name: string; color: string } | null {
  const u = (url || '').toLowerCase();
  if (u.includes('spotify.com')) return { name: 'Spotify', color: '#1db954' };
  if (u.includes('music.apple.com')) return { name: 'Apple Music', color: '#fc3c44' };
  if (u.includes('deezer.com')) return { name: 'Deezer', color: '#a238ff' };
  if (u.includes('soundcloud.com')) return { name: 'SoundCloud', color: '#ff5500' };
  if (u.includes('music.youtube.com')) return { name: 'YT Music', color: '#ff0000' };
  if (u.includes('tidal.com')) return { name: 'Tidal', color: '#38bdf8' };
  if (u.includes('bandcamp.com')) return { name: 'Bandcamp', color: '#629aa9' };
  return null;
}

const googleDriveId = (url: string) =>
  (url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i) || url.match(/drive\.google\.com\/open\?id=([^&]+)/i))?.[1];

const directDropboxUrl = (url: string) =>
  url.replace('www.dropbox.com', 'dl.dropboxusercontent.com').replace('?dl=0', '?raw=1');

const nonEmptyLines = (raw?: string) =>
  (raw || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

/** Une image par ligne. */
export function parseAvatarUrls(raw?: string): string[] {
  return nonEmptyLines(raw).map((url) => {
    const driveId = googleDriveId(url);
    return driveId ? `https://drive.google.com/thumbnail?id=${driveId}&sz=w400` : directDropboxUrl(url);
  });
}

/** Une piste par ligne : `Titre | url`, ou l'url seule. */
export function parseAudioTracks(raw?: string, defaultTitle?: string): Array<{ title: string; url: string }> {
  const directUrl = (url: string) => {
    const driveId = googleDriveId(url);
    return driveId ? `https://docs.google.com/uc?export=open&id=${driveId}` : directDropboxUrl(url);
  };
  return nonEmptyLines(raw).map((line, i) => {
    const pipeIdx = line.indexOf('|');
    if (pipeIdx > 0) {
      return {
        title: line.slice(0, pipeIdx).trim() || `Piste ${i + 1}`,
        url: directUrl(line.slice(pipeIdx + 1).trim()),
      };
    }
    const numbered = `${defaultTitle || 'Extrait'} #${i + 1}`;
    return { title: i === 0 && defaultTitle ? defaultTitle : numbered, url: directUrl(line) };
  });
}
