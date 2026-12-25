import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { POST } from '../app/api/import-links/route';

const DNS: Record<string, string> = { 'bio.test': '93.184.216.34', 'internal.test': '10.0.0.5' };
vi.mock('node:dns/promises', () => ({
  lookup: async (host: string) => [{ address: DNS[host] ?? host.replace(/^\[|\]$/g, ''), family: 4 }],
}));

const fetchMock = vi.fn<(url: string | URL) => Promise<Response>>();
const importLinks = (url: string) =>
  POST(new Request('http://x', { method: 'POST', body: JSON.stringify({ url }) }) as Parameters<typeof POST>[0]);

beforeEach(() => vi.stubGlobal('fetch', fetchMock));
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

it('extracts and classifies links, following public redirects', async () => {
  fetchMock
    .mockResolvedValueOnce(new Response(null, { status: 302, headers: { location: '/moi' } }))
    .mockResolvedValueOnce(new Response('<a href="https://open.spotify.com/artist/1">Mon Spotify</a>'));
  const res = await importLinks('bio.test');
  expect(await res.json()).toEqual({
    links: [{ url: 'https://open.spotify.com/artist/1', label: 'Mon Spotify', category: 'Musique', theme: 'emerald' }],
  });
  expect(String(fetchMock.mock.calls[1][0])).toBe('https://bio.test/moi');
});

it.each(['http://internal.test', 'http://127.0.0.1', 'http://[::1]', 'http://[::ffff:10.0.0.5]'])('refuses %s', async (url) => {
  expect((await importLinks(url)).status).toBe(400);
  expect(fetchMock).not.toHaveBeenCalled();
});

it('refuses a redirect to an internal address', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/' } }));
  expect((await importLinks('bio.test')).status).toBe(400);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
