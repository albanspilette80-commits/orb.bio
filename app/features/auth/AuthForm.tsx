import Link from 'next/link';
import { useUi } from '../../lib/i18n/useUi';
import { SignupFields } from './SignupFields';
import type { AuthState } from './useAuth';

/** À activer une fois Google configuré dans Supabase (Authentication → Providers). */
const GOOGLE_LOGIN = process.env.NEXT_PUBLIC_GOOGLE_LOGIN === '1';

interface AuthFormProps {
  auth: AuthState;
}

export function AuthForm({ auth }: AuthFormProps) {
  const ui = useUi();
  const {
    handleAuthSubmit,
    handleGoogleSignIn,
    emailJustConfirmed,
    authMode,
    authEmail,
    setAuthEmail,
    authPassword,
    setAuthPassword,
    authLoading,
    setAuthMode,
    setShowAuthModal,
  } = auth;

  return (
    <form onSubmit={handleAuthSubmit} className="space-y-3">
      {emailJustConfirmed && authMode === 'login' && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/45 px-3 py-2 text-xs text-emerald-200 font-semibold">
          ✓ Email confirmé ! Connecte-toi pour entrer dans ton système solaire.
        </div>
      )}
      <p className="text-xs text-cyan-100/80 leading-relaxed">
        {authMode === 'forgot'
          ? 'Entre ton email pour recevoir un lien de réinitialisation de mot de passe.'
          : authMode === 'reset'
            ? 'Choisis ton nouveau mot de passe (6 caractères minimum).'
            : authMode === 'login'
              ? 'Connecte-toi pour retrouver ta page et tes statistiques.'
              : 'Ta page est en ligne tout de suite, avec 30 jours PRO offerts, sans carte.'}
      </p>
      {GOOGLE_LOGIN && (authMode === 'login' || authMode === 'signup') && (
        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="w-full py-2.5 rounded-xl bg-white text-slate-900 font-bold text-xs cursor-pointer hover:bg-slate-200 transition"
        >
          Continuer avec Google
        </button>
      )}
      {(authMode === 'signup' || authMode === 'name') && <SignupFields auth={auth} />}
      {authMode !== 'reset' && authMode !== 'name' && (
        <input
          type="email"
          required
          value={authEmail}
          onChange={(e) => setAuthEmail(e.target.value)}
          placeholder="ton@email.com"
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
        />
      )}
      {authMode !== 'forgot' && authMode !== 'name' && (
        <input
          type="password"
          required
          minLength={6}
          value={authPassword}
          onChange={(e) => setAuthPassword(e.target.value)}
          placeholder={
            authMode === 'reset' ? 'Nouveau mot de passe (6+ caractères)' : 'Mot de passe (6+ caractères)'
          }
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
        />
      )}
      <button
        type="submit"
        disabled={authLoading}
        className="w-full py-2.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer hover:brightness-110 transition disabled:opacity-50"
      >
        {authLoading
          ? 'Chargement...'
          : authMode === 'login'
            ? 'Se connecter'
            : authMode === 'forgot'
              ? 'Envoyer le lien'
              : authMode === 'reset'
                ? 'Enregistrer le mot de passe'
                : 'Créer mon ORB'}
      </button>
      {authMode === 'login' && (
        <button
          type="button"
          onClick={() => setAuthMode('forgot')}
          className="w-full py-1 text-center text-xs text-slate-300 hover:text-cyan-200 hover:underline cursor-pointer"
        >
          Mot de passe oublié ?
        </button>
      )}
      {authMode !== 'reset' && authMode !== 'name' && (
        <button
          type="button"
          onClick={() => setAuthMode((m) => (m === 'login' ? 'signup' : 'login'))}
          className="w-full py-1 text-center text-xs text-cyan-300 hover:underline cursor-pointer"
        >
          {authMode === 'login' ? 'Pas encore de compte ? Créer mon ORB' : 'Déjà un compte ? Se connecter'}
        </button>
      )}
      <div className="pt-1 text-center">
        <Link
          href="/legal"
          onClick={() => setShowAuthModal(false)}
          className="inline-block py-1 text-xs text-slate-400 hover:text-cyan-200 hover:underline"
        >
          {ui.legal}
        </Link>
      </div>
    </form>
  );
}
