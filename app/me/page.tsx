'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';

export default function MeRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!supabase) {
          if (!cancelled) router.replace('/');
          return;
        }
        const { data } = await supabase.auth.getUser();
        const user = data?.user;
        if (!user) {
          if (!cancelled) router.replace('/');
          return;
        }
        const { data: myPage } = await supabase
          .from('orb_pages')
          .select('slug')
          .eq('owner_id', user.id)
          .limit(1)
          .maybeSingle();
        if (!cancelled) {
          if (myPage?.slug && myPage.slug !== 'home') {
            router.replace(`/${myPage.slug}`);
          } else {
            router.replace('/');
          }
        }
      } catch {
        if (!cancelled) router.replace('/');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <main className="min-h-screen w-full bg-[#020617] text-white flex flex-col items-center justify-center gap-4 px-4">
      <div className="relative w-14 h-14 flex items-center justify-center">
        <span className="absolute inset-0 rounded-full border-2 border-dashed border-cyan-400/70 animate-spin" />
        <span className="w-6 h-6 rounded-full bg-white shadow-[0_0_24px_#22d3ee,0_0_48px_#818cf8]" />
      </div>
      <p className="text-xs font-mono tracking-widest uppercase text-cyan-200/90">
        Ouverture de ton système solaire…
      </p>
    </main>
  );
}
