import { pageAddress } from './site';
import { sourceLabel } from './source';
import type { PageStats } from './data/stats';
import type { Planet } from './types';

const cell = (value: string | number) => `"${String(value ?? '').replace(/"/g, '""')}"`;

export function buildCrewCsv(subscribers: Array<{ email: string; created_at: string }>): string {
  return ['Email,Date inscription', ...subscribers.map((s) => `"${s.email}","${s.created_at}"`)].join('\r\n');
}

export interface StatsReport {
  slug: string;
  handle: string;
  planets: Planet[];
  pageViews: number;
  followerCount: number;
  energyCount: number;
  bookingCount: number;
  stats: PageStats | null;
  now: Date;
}

/** CSV séparé par des points-virgules avec BOM, pour s'ouvrir directement dans Excel en français. */
export function buildStatsCsv(report: StatsReport): string {
  const { slug, handle, planets, pageViews, stats, now } = report;
  const date = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const totalClicks = planets.reduce((sum, p) => sum + p.clicks, 0);
  const percent = (part: number, total: number) => (total > 0 ? ((part / total) * 100).toFixed(1) : '0.0');

  const rows: Array<Array<string | number>> = [
    [cell('RAPPORT ANALYTICS ORB'), cell(handle), cell(`Généré le ${date}`)],
    [cell('URL de la page'), cell(`https://${pageAddress(slug)}`)],
    [],
    [cell('RÉSUMÉ GLOBAL'), cell('Valeur')],
    [cell('Vues totales'), pageViews],
    [cell('Clics totaux'), totalClicks],
    [cell('Taux de clic (CTR)'), cell(`${percent(totalClicks, pageViews)} %`)],
    [cell('Abonnés (En orbite)'), report.followerCount],
    [cell('Force reçue'), report.energyCount],
    [cell('Demandes Booking reçues'), report.bookingCount],
    [],
    [cell('CLASSEMENT DES PLANÈTES')],
    ['Rang', 'Planète', 'Catégorie', 'Clics', 'Part des clics (%)', 'Statut', 'Lien principal'].map(cell),
    ...[...planets]
      .sort((a, b) => b.clicks - a.clicks)
      .map((p, idx) => [
        idx + 1,
        cell(p.label),
        cell(p.category || 'Général'),
        p.clicks,
        cell(`${percent(p.clicks, totalClicks)} %`),
        cell(p.active ? 'Active' : 'Masquée'),
        cell(p.url || ''),
      ]),
  ];
  if (stats) {
    const { current, previous, sources, daily = [] } = stats;
    rows.push(
      [],
      [cell(`${stats.days} DERNIERS JOURS`), cell('Période'), cell('Période précédente')],
      [cell('Visites'), current.visits, previous.visits],
      [cell('Clics sortants'), current.clicks, previous.clicks],
      [cell('Contacts'), current.contacts, previous.contacts],
      [],
      ['Source', 'Visites', 'Contacts'].map(cell),
      ...sources.map((s) => [cell(sourceLabel(s.source)), s.visits, s.contacts]),
      [],
      ['Jour', 'Visites', 'Clics sortants'].map(cell),
      ...daily.map((d) => [cell(d.day), d.visits, d.clicks])
    );
  }
  return '\uFEFF' + rows.map((row) => row.join(';')).join('\r\n');
}
