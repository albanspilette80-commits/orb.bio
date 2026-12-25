'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/data/client';
import { useUi } from '../../lib/i18n/useUi';

export function AboutProCta() {
  const ui = useUi();
  const [state, setState] = useState<'guest' | 'eligible' | 'used' | 'pro'>('guest');

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    supabase.auth.getSession().then(async ({ data }) => {
      const uid = data.session?.user?.id;
      if (!uid || cancelled) return;
      const { data: page } = await supabase!
        .from('orb_pages')
        .select('plan, trial_ends_at')
        .eq('owner_id', uid)
        .limit(1)
        .maybeSingle();
      if (cancelled || !page) return;
      if (page.plan === 'pro' || (page.plan === 'trial' && (!page.trial_ends_at || Date.now() < new Date(page.trial_ends_at).getTime()))) {
        setState('pro');
      } else if (page.trial_ends_at) {
        setState('used');
      } else {
        setState('eligible');
      }
    }).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === 'pro') {
    return (
      <Link
        href="/me"
        className="block w-full py-2.5 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs text-center hover:brightness-110 transition"
      >
        Accéder à mon univers PRO →
      </Link>
    );
  }

  if (state === 'used') {
    return (
      <>
        <Link
          href="/me?upgrade=1"
          className="block w-full py-2.5 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs text-center hover:brightness-110 transition"
        >
          Passer à ORB PRO — 6 € / mois ou 49 € / an
        </Link>
        <p className="text-[10px] text-center text-slate-300 font-semibold">
          0 % de commission · Sans engagement · Données &amp; stats conservées
        </p>
      </>
    );
  }

  return (
    <>
      <Link
        href={state === 'eligible' ? '/me?start_trial=1' : '/?signup=1'}
        className="block w-full py-2.5 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs text-center hover:brightness-110 transition"
      >
        {state === 'eligible' ? 'Activer mes 30 jours PRO gratuits' : ui.try30Days}
      </Link>
      <p className="text-[10px] text-center text-emerald-300/90 font-semibold">
        Aucune carte de paiement requise pour la version gratuite et l’essai de 30 jours
      </p>
    </>
  );
}
