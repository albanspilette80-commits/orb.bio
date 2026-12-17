import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      className="min-h-dvh w-full text-slate-100 flex flex-col items-center justify-center p-6 text-center"
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(0, 81, 255, 0.25) 0%, rgba(0, 240, 255, 0.08) 32%, transparent 68%), linear-gradient(180deg, #01040d 0%, #030b26 55%, #010513 100%)',
      }}
    >
      <div className="max-w-md rounded-3xl bg-slate-950/90 border border-cyan-400/35 p-7 space-y-4 shadow-[0_0_50px_rgba(34,211,238,0.16)]">
        <div className="inline-block px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[11px] font-mono uppercase tracking-widest text-cyan-300">
          404 · Hors de la galaxie
        </div>
        <h1 className="text-2xl font-black text-white">Système solaire introuvable</h1>
        <p className="text-xs text-slate-300 leading-relaxed">
          Ce lien ne correspond à aucun créateur en orbite sur ORB.bio, ou ce système solaire a été supprimé.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link
            href="/"
            className="px-4 py-2.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-extrabold text-xs hover:brightness-110 transition"
          >
            Retour vers ORB.bio
          </Link>
          <Link
            href="/about"
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-400/40 text-cyan-200 font-bold text-xs transition"
          >
            Créer mon univers
          </Link>
        </div>
      </div>
    </main>
  );
}
