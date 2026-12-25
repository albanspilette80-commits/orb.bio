import { lookup } from 'node:dns/promises';
import { BlockList, isIPv6 } from 'node:net';

const MAX_REDIRECTS = 5;

const PRIVATE_ADDRESSES = new BlockList();
for (const [network, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.168.0.0', 16],
  ['224.0.0.0', 3],
] as const) {
  PRIVATE_ADDRESSES.addSubnet(network, prefix);
}
for (const [network, prefix] of [
  ['::', 127],
  ['fc00::', 7],
  ['fe80::', 10],
  ['ff00::', 8],
] as const) {
  PRIVATE_ADDRESSES.addSubnet(network, prefix, 'ipv6');
}

export class ForbiddenUrlError extends Error {}

async function assertPublicUrl(url: URL) {
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new ForbiddenUrlError('Protocole non autorisé.');
  }
  const addresses = await lookup(url.hostname.replace(/^\[|\]$/g, ''), { all: true });
  if (addresses.some(({ address }) => PRIVATE_ADDRESSES.check(address, isIPv6(address) ? 'ipv6' : 'ipv4'))) {
    throw new ForbiddenUrlError('Domaine non autorisé.');
  }
}

/** `fetch` pour une URL fournie par un utilisateur : chaque redirection est vérifiée avant d'être suivie. */
export async function fetchPublicUrl(url: URL, init: RequestInit): Promise<Response> {
  let current = url;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublicUrl(current);
    const res = await fetch(current, { ...init, redirect: 'manual' });
    const location = res.headers.get('location');
    if (res.status < 300 || res.status >= 400 || !location) return res;
    current = new URL(location, current);
  }
  throw new Error('Trop de redirections');
}
