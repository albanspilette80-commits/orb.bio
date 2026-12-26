import { NextResponse } from 'next/server';
import { loadOrbPage } from '../../lib/data/pages';
import { hasPro } from '../../lib/plan';
import { getAdminClient } from '../../lib/server/admin';
import { buildMailHtml, isMailConfigured, sendMails, unsubscribeHeaders, unsubscribeUrl } from '../../lib/server/mail';
import { getRequestSlug } from '../../lib/server/session';
import { SITE_URL } from '../../lib/site';

/** Lignes renvoyées au plus par une lecture Supabase. */
const PAGE_SIZE = 1000;

const refuse = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Envoie un message du créateur à tous les inscrits de son équipage, une fois par jour au plus. */
export async function POST(request: Request) {
  const slug = await getRequestSlug(request);
  if (!slug) return refuse('Connecte-toi pour écrire à ton équipage.', 401);
  const input = (await request.json().catch(() => ({}))) as { subject?: string; body?: string };
  const subject = String(input.subject ?? '').trim().slice(0, 120);
  const body = String(input.body ?? '').trim().slice(0, 3000);
  if (!subject || !body) return refuse('Écris un objet et un message.', 400);

  const admin = getAdminClient();
  if (!admin || !isMailConfigured() || !process.env.CRON_SECRET) {
    return refuse('L’envoi d’e-mails n’est pas encore activé.', 503);
  }
  const page = await loadOrbPage(slug);
  if (!page || !hasPro(slug, page.plan, page.trial_ends_at, Date.now())) {
    return refuse('Les campagnes font partie d’ORB PRO.', 403);
  }
  const { count, error: rateErr } = await admin
    .from('orb_campaigns')
    .select('id', { count: 'exact', head: true })
    .eq('slug', slug)
    .gte('created_at', new Date(Date.now() - 86_400_000).toISOString());
  if (rateErr) return refuse('Impossible de vérifier la limite d’envoi, réessaie.', 502);
  if ((count ?? 0) > 0) return refuse('Une campagne par jour au maximum : réessaie demain.', 429);

  const emails: string[] = [];
  for (let from = 0; from % PAGE_SIZE === 0; from = emails.length) {
    const { data, error } = await admin
      .from('orb_mission_subscribers')
      .select('email')
      .eq('slug', slug)
      .order('email')
      .range(from, from + PAGE_SIZE - 1);
    if (error) return refuse('Ta liste n’a pas pu être lue, réessaie dans un instant.', 502);
    if (data.length === 0) break;
    emails.push(...data.map((row) => String(row.email)));
  }
  if (emails.length === 0) return refuse('Personne n’est encore inscrit à ton équipage.', 400);

  // Enregistrée avant l'envoi : un double clic ne l'envoie pas deux fois
  const { data: campaign, error } = await admin
    .from('orb_campaigns')
    .insert({ slug, subject, body, recipients: emails.length })
    .select('id')
    .single();
  if (error) return refuse('Envoi impossible, réessaie dans un instant.', 502);

  const { handle } = page.creator;
  const sent = await sendMails(
    emails.map((email) => {
      const unsubscribe = unsubscribeUrl('crew', slug, email);
      return {
        to: email,
        subject,
        html: buildMailHtml({
          title: subject,
          paragraphs: [...body.split(/\n{2,}/), `— ${handle}`],
          button: { label: `Voir la page de ${handle}`, url: `${SITE_URL}/${slug}?s=equipage` },
          unsubscribeUrl: unsubscribe,
        }),
        headers: unsubscribeHeaders(unsubscribe),
      };
    }),
    `campaign-${campaign.id}`
  );
  if (!sent) return refuse('L’envoi s’est interrompu : une partie de ton équipage a pu recevoir le message.', 502);
  return NextResponse.json({ sent: emails.length });
}
