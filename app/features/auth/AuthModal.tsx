import { AccountSummary } from './AccountSummary';
import { AuthForm } from './AuthForm';
import type { AuthState } from './useAuth';
import type { PageAccessState } from './usePageAccess';

interface AuthModalProps {
  pageSlug: string;
  auth: AuthState;
  access: PageAccessState;
}

export function AuthModal({ pageSlug, auth, access }: AuthModalProps) {
  const { setShowAuthModal, authMode, authUser, authEmail, setAuthMode } = auth;

  return (
    <div
      onClick={() => setShowAuthModal(false)}
      className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-slate-950/95 border border-cyan-400/45 p-5 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base text-white">
            {authMode === 'reset'
              ? 'Nouveau mot de passe'
              : authMode === 'verify-email'
                ? 'Confirme ton adresse email'
                : authUser
                  ? 'Mon Compte Créateur'
                  : authMode === 'login'
                    ? 'Connexion Créateur'
                    : authMode === 'forgot'
                      ? 'Mot de passe oublié'
                      : 'Créer un Compte'}
          </h2>
          <button
            type="button"
            onClick={() => setShowAuthModal(false)}
            className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>

        {authMode === 'verify-email' ? (
          <div className="space-y-3.5 text-center">
            <div className="rounded-2xl bg-cyan-500/10 border border-cyan-400/35 p-4 space-y-2">
              <div className="text-sm font-extrabold text-cyan-200">Email de confirmation envoyé !</div>
              <p className="text-xs text-slate-200 leading-relaxed">
                Ouvre ta boîte mail (<span className="font-mono text-cyan-300">{authEmail}</span>) et clique
                sur le lien de confirmation Supabase (pense à vérifier tes spams).
              </p>
              <p className="text-[11px] text-slate-400">
                Une fois confirmé, tu seras ramené ici automatiquement pour te connecter à ton système
                solaire.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className="w-full py-2.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-extrabold text-xs cursor-pointer hover:brightness-110 transition"
            >
              J’ai confirmé mon email → Me connecter
            </button>
          </div>
        ) : authUser && authMode !== 'reset' ? (
          <AccountSummary pageSlug={pageSlug} auth={auth} access={access} />
        ) : (
          <AuthForm auth={auth} />
        )}
      </div>
    </div>
  );
}
