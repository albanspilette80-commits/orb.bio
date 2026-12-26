import { getAdminClient } from '../../lib/server/admin';
import { isValidUnsubscribe, type MailList } from '../../lib/server/mail';

const page = (content: string, status = 200) =>
  new Response(
    `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Désinscription — ORB</title><body style="font-family:system-ui,sans-serif;background:#020617;color:#e2e8f0;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center"><main style="padding:24px">${content}</main></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );

function readLink(request: Request) {
  const params = new URL(request.url).searchParams;
  const list = params.get('list') as MailList;
  const slug = params.get('slug') ?? '';
  const email = params.get('email') ?? '';
  return isValidUnsubscribe(list, slug, email, params.get('sig') ?? '') ? { list, slug, email } : null;
}

/** Demande confirmation : les messageries ouvrent parfois les liens toutes seules. */
export async function GET(request: Request) {
  if (!readLink(request)) return page('<p>Ce lien n’est plus valable.</p>', 400);
  return page(
    '<h1 style="font-size:20px">Ne plus recevoir ces e-mails ?</h1><form method="post"><button style="background:#22d3ee;color:#020617;border:0;border-radius:12px;padding:12px 20px;font-weight:700;cursor:pointer">Me désinscrire</button></form>'
  );
}

export async function POST(request: Request) {
  const link = readLink(request);
  const admin = getAdminClient();
  if (!link || !admin) return page('<p>Ce lien n’est plus valable.</p>', 400);
  const { error } =
    link.list === 'crew'
      ? await admin.from('orb_mission_subscribers').delete().eq('slug', link.slug).eq('email', link.email)
      : await admin.from('orb_pages').update({ weekly_report: false }).eq('slug', link.slug);
  if (error) return page('<p>La désinscription a échoué, réessaie dans un instant.</p>', 502);
  return page('<h1 style="font-size:20px">C’est fait</h1><p>Tu ne recevras plus ces e-mails.</p>');
}
