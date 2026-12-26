import { NextResponse } from 'next/server';
import { getAdminClient } from '../../../lib/server/admin';
import { buildMailHtml, isMailConfigured, sendMails, unsubscribeHeaders, unsubscribeUrl } from '../../../lib/server/mail';
import { SITE_URL } from '../../../lib/site';
import { buildWeeklyReport, type WeeklyReportRow } from '../../../lib/weeklyReport';

/** Bilan du lundi, lancé par Vercel (voir vercel.json). */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }
  const admin = getAdminClient();
  if (!admin || !isMailConfigured()) return NextResponse.json({ error: 'E-mails non configurés' }, { status: 503 });

  const { data, error } = await admin.rpc('orb_weekly_reports');
  if (error) return NextResponse.json({ error: error.message }, { status: 502 });

  const now = Date.now();
  const mails = (data as WeeklyReportRow[]).map((row) => {
    const unsubscribe = unsubscribeUrl('weekly', row.slug, row.email);
    return {
      to: row.email,
      subject: `Ta semaine sur ORB : ${row.stats.visits} visite${row.stats.visits > 1 ? 's' : ''}`,
      html: buildMailHtml({
        title: `La semaine de ${row.handle}`,
        paragraphs: buildWeeklyReport(row, now),
        button: { label: 'Ouvrir mes statistiques', url: `${SITE_URL}/${row.slug}?stats=1` },
        unsubscribeUrl: unsubscribe,
      }),
      headers: unsubscribeHeaders(unsubscribe),
    };
  });
  const sent = await sendMails(mails, `weekly-${new Date(now).toISOString().slice(0, 10)}`);
  return NextResponse.json({ sent: sent ? mails.length : 0 }, { status: sent ? 200 : 502 });
}
