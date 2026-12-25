import Link from 'next/link';
import type { AuthState } from './useAuth';
import type { PageAccessState } from './usePageAccess';

interface AccountSummaryProps {
  pageSlug: string;
  auth: AuthState;
  access: PageAccessState;
}

export function AccountSummary({ pageSlug, auth, access }: AccountSummaryProps) {
  const { authUser, userOwnedSlug, setShowAuthModal, handleSignOut } = auth;
  const { isPageOwner } = access;

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/35 p-3 text-xs space-y-1">
        <div className="text-emerald-300 font-bold">✓ Connecté (1 page max / compte)</div>
        <div className="text-slate-200 truncate">{authUser?.email}</div>
        <div className="text-[11px] text-cyan-200/75">
          {isPageOwner ? (
            <>
              Page synchronisée : <span className="font-mono text-cyan-300">/{pageSlug}</span>
            </>
          ) : userOwnedSlug ? (
            <>
              Ta page :{' '}
              <Link
                href={userOwnedSlug === 'home' ? '/' : `/${userOwnedSlug}`}
                onClick={() => setShowAuthModal(false)}
                className="font-mono text-cyan-300 underline"
              >
                /{userOwnedSlug} →
              </Link>
            </>
          ) : (
            'Cette page appartient déjà à un autre créateur.'
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={handleSignOut}
        className="w-full py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-200 font-bold text-xs cursor-pointer transition"
      >
        Se déconnecter
      </button>
    </div>
  );
}
